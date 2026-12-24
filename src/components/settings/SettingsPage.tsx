"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Building2,
  Globe,
  Users,
  Save,
  Plus,
  ShieldCheck,
  UserRound,
  Power,
  X,
  Settings2,
} from "lucide-react";

type Tab = "union" | "general" | "users";

interface SystemUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "manager" | "staff";
  active: boolean;
}

export default function SettingsPage() {
  const t = useTranslations("Settings");

  const [activeTab, setActiveTab] = useState<Tab>("union");
  const [saved, setSaved] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);

  const [union, setUnion] = useState({
    name: "اتحادیه طلافروشان افغانستان",
    address: "کابل، افغانستان",
    phone: "+93 700 000 000",
    email: "info@goldunion.af",
    description: "مرجع مرکزی مدیریت و هماهنگی طلافروشان افغانستان",
  });

  const [general, setGeneral] = useState({
    language: "fa",
    currency: "AFN",
    timezone: "Asia/Kabul",
    dateFormat: "DD/MM/YYYY",
  });

  const [users, setUsers] = useState<SystemUser[]>([
    {
      id: 1,
      name: "مدیر سیستم",
      email: "admin@goldunion.af",
      role: "admin",
      active: true,
    },
    {
      id: 2,
      name: "مدیر اتحادیه",
      email: "manager@goldunion.af",
      role: "manager",
      active: true,
    },
    {
      id: 3,
      name: "کارمند ثبت معلومات",
      email: "staff@goldunion.af",
      role: "staff",
      active: false,
    },
  ]);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "staff" as SystemUser["role"],
  });

  const tabs = [
    { id: "union" as Tab, label: t("unionTab"), icon: Building2 },
    { id: "general" as Tab, label: t("generalTab"), icon: Settings2 },
    { id: "users" as Tab, label: t("usersTab"), icon: Users },
  ];

  function saveSettings() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  function toggleUser(id: number) {
    setUsers((current) =>
      current.map((user) =>
        user.id === id ? { ...user, active: !user.active } : user
      )
    );
  }

  function addUser() {
    if (!newUser.name.trim() || !newUser.email.trim()) return;

    setUsers((current) => [
      ...current,
      {
        id: Date.now(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        active: true,
      },
    ]);

    setNewUser({ name: "", email: "", role: "staff" });
    setShowAddUser(false);
  }

  function roleLabel(role: SystemUser["role"]) {
    return t(`roles.${role}`);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("subtitle")}</p>
        </div>

        {activeTab !== "users" && (
          <button
            onClick={saveSettings}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90"
          >
            <Save size={17} />
            {t("save")}
          </button>
        )}
      </div>

      {/* Success message */}
      {saved && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-600">
          {t("saved")}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                selected
                  ? "bg-[var(--gold)] text-black"
                  : "text-[var(--muted)] hover:bg-[var(--hover)]"
              }`}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Union information */}
      {activeTab === "union" && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--gold)]/10 p-3 text-[var(--gold)]">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="font-bold">{t("unionTitle")}</h2>
              <p className="text-sm text-[var(--muted)]">
                {t("unionDescription")}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label={t("unionName")}
              value={union.name}
              onChange={(value) => setUnion({ ...union, name: value })}
            />
            <Field
              label={t("address")}
              value={union.address}
              onChange={(value) => setUnion({ ...union, address: value })}
            />
            <Field
              label={t("phone")}
              value={union.phone}
              onChange={(value) => setUnion({ ...union, phone: value })}
            />
            <Field
              label={t("email")}
              value={union.email}
              onChange={(value) => setUnion({ ...union, email: value })}
            />
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">
              {t("description")}
            </label>
            <textarea
              value={union.description}
              onChange={(e) =>
                setUnion({ ...union, description: e.target.value })
              }
              rows={4}
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none transition focus:border-[var(--gold)]"
            />
          </div>
        </section>
      )}

      {/* General settings */}
      {activeTab === "general" && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--gold)]/10 p-3 text-[var(--gold)]">
              <Globe size={22} />
            </div>
            <div>
              <h2 className="font-bold">{t("generalTitle")}</h2>
              <p className="text-sm text-[var(--muted)]">
                {t("generalDescription")}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <SelectField
              label={t("language")}
              value={general.language}
              onChange={(value) => setGeneral({ ...general, language: value })}
              options={[
                { value: "fa", label: "فارسی" },
                { value: "en", label: "English" },
              ]}
            />

            <SelectField
              label={t("currency")}
              value={general.currency}
              onChange={(value) => setGeneral({ ...general, currency: value })}
              options={[
                { value: "AFN", label: "AFN - افغانی" },
                { value: "USD", label: "USD - دالر" },
              ]}
            />

            <SelectField
              label={t("timezone")}
              value={general.timezone}
              onChange={(value) => setGeneral({ ...general, timezone: value })}
              options={[
                { value: "Asia/Kabul", label: "Asia/Kabul" },
                { value: "Europe/London", label: "Europe/London" },
                { value: "UTC", label: "UTC" },
              ]}
            />

            <SelectField
              label={t("dateFormat")}
              value={general.dateFormat}
              onChange={(value) =>
                setGeneral({ ...general, dateFormat: value })
              }
              options={[
                { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
              ]}
            />
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <ShieldCheck className="mt-0.5 text-[var(--gold)]" size={20} />
            <div>
              <p className="text-sm font-semibold">{t("settingsNoteTitle")}</p>
              <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                {t("settingsNote")}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* User management */}
      {activeTab === "users" && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[var(--gold)]/10 p-3 text-[var(--gold)]">
                <Users size={22} />
              </div>
              <div>
                <h2 className="font-bold">{t("usersTitle")}</h2>
                <p className="text-sm text-[var(--muted)]">
                  {t("usersDescription")}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowAddUser(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-3 text-sm font-semibold text-black hover:opacity-90"
            >
              <Plus size={17} />
              {t("addUser")}
            </button>
          </div>

          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col gap-4 rounded-xl border border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--hover)] p-3">
                    <UserRound size={20} />
                  </div>
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-[var(--muted)]">{user.email}</p>
                    <span className="mt-2 inline-block rounded-lg bg-[var(--gold)]/10 px-2 py-1 text-xs text-[var(--gold)]">
                      {roleLabel(user.role)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`text-xs font-medium ${
                      user.active ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {user.active ? t("active") : t("inactive")}
                  </span>

                  <button
                    onClick={() => toggleUser(user.id)}
                    className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--hover)]"
                    title={user.active ? t("deactivate") : t("activate")}
                  >
                    <Power size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add user modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("addUser")}</h2>
              <button
                onClick={() => setShowAddUser(false)}
                className="rounded-lg p-2 hover:bg-[var(--hover)]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4">
              <Field
                label={t("fullName")}
                value={newUser.name}
                onChange={(value) => setNewUser({ ...newUser, name: value })}
              />
              <Field
                label={t("email")}
                value={newUser.email}
                onChange={(value) => setNewUser({ ...newUser, email: value })}
              />
              <SelectField
                label={t("role")}
                value={newUser.role}
                onChange={(value) =>
                  setNewUser({
                    ...newUser,
                    role: value as SystemUser["role"],
                  })
                }
                options={[
                  { value: "admin", label: t("roles.admin") },
                  { value: "manager", label: t("roles.manager") },
                  { value: "staff", label: t("roles.staff") },
                ]}
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={addUser}
                disabled={!newUser.name.trim() || !newUser.email.trim()}
                className="flex-1 rounded-xl bg-[var(--gold)] px-4 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("add")}
              </button>
              <button
                onClick={() => setShowAddUser(false)}
                className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm"
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[var(--gold)]"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[var(--gold)]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
