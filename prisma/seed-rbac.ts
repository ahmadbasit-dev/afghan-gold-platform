
import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

const ADMIN_EMAIL = "ahmadbasit249@gmail.com";

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const permissions = [
  ["dashboard.view", "مشاهده داشبورد"],

  ["users.view", "مشاهده کاربران"],
  ["users.create", "ایجاد کاربر"],
  ["users.update", "ویرایش کاربر"],
  ["users.delete", "حذف کاربر"],

  ["stores.view", "مشاهده فروشگاه‌ها"],
  ["stores.create", "ایجاد فروشگاه"],
  ["stores.update", "ویرایش فروشگاه"],
  ["stores.delete", "حذف فروشگاه"],
  ["stores.manage_status", "مدیریت وضعیت فروشگاه"],

  ["rates.view", "مشاهده نرخ طلا"],
  ["rates.publish", "انتشار نرخ طلا"],
  ["rates.manage", "مدیریت نرخ‌ها"],

  ["pricing.view", "مشاهده تنظیمات قیمت‌گذاری"],
  ["pricing.update", "ویرایش قیمت‌گذاری"],

  ["announcements.view", "مشاهده اطلاعیه‌ها"],
  ["announcements.create", "ایجاد اطلاعیه"],
  ["announcements.update", "ویرایش اطلاعیه"],
  ["announcements.delete", "حذف اطلاعیه"],

  ["reports.view", "مشاهده گزارش‌ها"],
  ["settings.manage", "مدیریت تنظیمات"],
] as const;

const allPermissionKeys = permissions.map(([key]) => key);

const roles = [
  {
    key: "SUPER_ADMIN",
    name: "مدیر ارشد سیستم",
    description: "دسترسی کامل به تمام بخش‌های پلتفرم",
    permissions: allPermissionKeys,
  },
  {
    key: "UNION_CHAIRMAN",
    name: "رئیس اتحادیه",
    description: "مدیریت و نظارت بر بخش‌های اتحادیه",
    permissions: allPermissionKeys.filter(
      (key) => key !== "users.delete",
    ),
  },
  {
    key: "UNION_MANAGER",
    name: "مدیر اجرایی اتحادیه",
    description: "مدیریت عملیات روزانه اتحادیه",
    permissions: [
      "dashboard.view",
      "users.view",
      "stores.view",
      "stores.create",
      "stores.update",
      "stores.manage_status",
      "rates.view",
      "rates.publish",
      "rates.manage",
      "pricing.view",
      "pricing.update",
      "announcements.view",
      "announcements.create",
      "announcements.update",
      "reports.view",
    ],
  },
  {
    key: "UNION_STAFF",
    name: "کارمند اتحادیه",
    description: "دسترسی محدود برای مشاهده اطلاعات",
    permissions: [
      "dashboard.view",
      "stores.view",
      "rates.view",
      "announcements.view",
      "reports.view",
    ],
  },
] as const;

async function main() {
  const databaseUrl = new URL(connectionString!);

  console.log("Starting RBAC seed...");
  console.log("Database host:", databaseUrl.hostname);
  console.log("Database name:", databaseUrl.pathname);

  // 1. Create or update permissions
  await prisma.$transaction(async (tx) => {
    for (const [key, name] of permissions) {
      await tx.permission.upsert({
        where: { key },
        update: { name },
        create: { key, name },
      });
    }

    // 2. Create or update roles
    for (const role of roles) {
      await tx.role.upsert({
        where: { key: role.key },
        update: {
          name: role.name,
          description: role.description,
        },
        create: {
          key: role.key,
          name: role.name,
          description: role.description,
        },
      });
    }

    // 3. Connect roles to permissions
    for (const role of roles) {
      const savedRole = await tx.role.findUniqueOrThrow({
        where: { key: role.key },
        select: { id: true },
      });

      const savedPermissions = await tx.permission.findMany({
        where: {
          key: { in: [...role.permissions] },
        },
        select: { id: true },
      });

      await tx.rolePermission.createMany({
        data: savedPermissions.map((permission) => ({
          roleId: savedRole.id,
          permissionId: permission.id,
        })),
        skipDuplicates: true,
      });
    }
  });

  console.log("Permissions and roles created successfully.");

  // 4. Find the existing administrator by email
  const adminUser = await prisma.user.findUnique({
    where: {
      email: ADMIN_EMAIL,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      banned: true,
    },
  });

  if (!adminUser) {
    throw new Error(
      `Administrator ${ADMIN_EMAIL} was not found in this database. RBAC data was saved, but SUPER_ADMIN was not assigned.`,
    );
  }

  // 5. Verify administrator account
  if (adminUser.role !== "admin") {
    throw new Error(
      `Expected Better Auth role "admin", received "${adminUser.role}".`,
    );
  }

  if (!adminUser.isActive || adminUser.banned) {
    throw new Error("Administrator account is inactive or banned.");
  }

  // 6. Find SUPER_ADMIN role
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { key: "SUPER_ADMIN" },
    select: { id: true },
  });

  // 7. Assign SUPER_ADMIN
  await prisma.userRole.createMany({
    data: [
      {
        userId: adminUser.id,
        roleId: superAdminRole.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log("Administrator verified:", adminUser.email);
  console.log("SUPER_ADMIN assigned successfully.");

  console.log("\nRBAC seed completed successfully.");
  console.log(`Permissions: ${permissions.length}`);
  console.log(`Roles: ${roles.length}`);
}

main()
  .catch((error) => {
    console.error("\nRBAC seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
