
"use client";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Plus,
  Search,
  Eye,
  Pencil,
  X,
  Phone,
  MapPin,
  Store,
  CalendarDays,
  CreditCard,
  Filter,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

type MemberStatus = "active" | "pending" | "suspended";

interface Member {
  id: number;
  name: string;
  fatherName: string;
  phone: string;
  membershipNumber: string;
  store: string;
  address: string;
  joinedAt: string;
  expiresAt: string;
  status: MemberStatus;
}

const initialMembers: Member[] = [
  {
    id: 1,
    name: "احمد احمدی",
    fatherName: "عبدالرحمن",
    phone: "0780123456",
    membershipNumber: "MEM-1001",
    store: "زرگری احمدی",
    address: "کابل، شهرنو",
    joinedAt: "2025-01-15",
    expiresAt: "2027-01-15",
    status: "active",
  },
  {
    id: 2,
    name: "محمد کریمی",
    fatherName: "عبدالله",
    phone: "0790123456",
    membershipNumber: "MEM-1002",
    store: "طلای الماس",
    address: "کابل، جاده میوند",
    joinedAt: "2025-05-10",
    expiresAt: "2026-12-20",
    status: "pending",
  },
  {
    id: 3,
    name: "عبدالله بهار",
    fatherName: "محمد",
    phone: "0770123456",
    membershipNumber: "MEM-1003",
    store: "زرگری بهار",
    address: "هرات، مرکز شهر",
    joinedAt: "2024-09-20",
    expiresAt: "2027-09-20",
    status: "active",
  },
  {
    id: 4,
    name: "حامد نوری",
    fatherName: "غلام نبی",
    phone: "0785123456",
    membershipNumber: "MEM-1004",
    store: "طلای نور",
    address: "مزار شریف، روضه",
    joinedAt: "2024-08-15",
    expiresAt: "2025-08-15",
    status: "suspended",
  },
  {
    id: 5,
    name: "فرید ستاره",
    fatherName: "عبدالکریم",
    phone: "0700123456",
    membershipNumber: "MEM-1005",
    store: "زرگری ستاره",
    address: "کندهار، مرکز شهر",
    joinedAt: "2026-01-01",
    expiresAt: "2027-01-01",
    status: "active",
  },
];

const emptyForm = {
  name: "",
  fatherName: "",
  phone: "",
  membershipNumber: "",
  store: "",
  address: "",
  joinedAt: "",
  expiresAt: "",
};

export default function MembersPage() {
  const t = useTranslations("Members");
  const locale = useLocale();
  const isRTL = locale === "fa";

  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modal, setModal] = useState<
    "add" | "edit" | "details" | null
  >(null);

  const [selectedMember, setSelectedMember] =
    useState<Member | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [success, setSuccess] = useState("");

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const query = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(query) ||
        member.fatherName.toLowerCase().includes(query) ||
        member.phone.includes(query) ||
        member.membershipNumber.toLowerCase().includes(query) ||
        member.store.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const activeCount = members.filter(
    (member) => member.status === "active"
  ).length;

  const pendingCount = members.filter(
    (member) => member.status === "pending"
  ).length;

  const suspendedCount = members.filter(
    (member) => member.status === "suspended"
  ).length;

  function openAddModal() {
    setForm(emptyForm);
    setSelectedMember(null);
    setModal("add");
  }

  function openEditModal(member: Member) {
    setSelectedMember(member);

    setForm({
      name: member.name,
      fatherName: member.fatherName,
      phone: member.phone,
      membershipNumber: member.membershipNumber,
      store: member.store,
      address: member.address,
      joinedAt: member.joinedAt,
      expiresAt: member.expiresAt,
    });

    setModal("edit");
  }

  function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (modal === "add") {
      const newMember: Member = {
        id: Date.now(),
        ...form,
        status: "pending",
      };

      setMembers((previous) => [newMember, ...previous]);
      setSuccess(t("addSuccess"));
    }

    if (modal === "edit" && selectedMember) {
      setMembers((previous) =>
        previous.map((member) =>
          member.id === selectedMember.id
            ? { ...member, ...form }
            : member
        )
      );

      setSuccess(t("editSuccess"));
    }

    setModal(null);
  }

  function changeStatus(
    member: Member,
    status: MemberStatus
  ) {
    setMembers((previous) =>
      previous.map((item) =>
        item.id === member.id
          ? { ...item, status }
          : item
      )
    );

    setSuccess(t("statusUpdated"));
    setModal(null);
  }

  function statusBadge(status: MemberStatus) {
    const styles = {
      active: "bg-green-500/10 text-green-600",
      pending: "bg-amber-500/10 text-amber-600",
      suspended: "bg-red-500/10 text-red-600",
    };

    const labels = {
      active: t("active"),
      pending: t("pending"),
      suspended: t("suspended"),
    };

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
      >
        {labels[status]}
      </span>
    );
  }

  const stats = [
    {
      title: t("totalMembers"),
      value: members.length,
      icon: Users,
      color: "text-[#b58a35]",
      bg: "bg-[#b58a35]/10",
    },
    {
      title: t("activeMembers"),
      value: activeCount,
      icon: UserCheck,
      color: "text-green-600",
      bg: "bg-green-500/10",
    },
    {
      title: t("pendingMembers"),
      value: pendingCount,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-500/10",
    },
    {
      title: t("suspendedMembers"),
      value: suspendedCount,
      icon: UserX,
      color: "text-red-600",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {t("description")}
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#b58a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#98712a]"
        >
          <Plus size={18} />
          {t("addMember")}
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--muted)]">
                    {item.title}
                  </p>
                  <h2 className="mt-3 text-2xl font-bold">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={23} className={item.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Members table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold">{t("membersList")}</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("membersListDescription")}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                  isRTL ? "right-3" : "left-3"
                }`}
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("search")}
                className={`w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-sm outline-none focus:border-[#b58a35] sm:w-64 ${
                  isRTL ? "pr-10 pl-3" : "pl-10 pr-3"
                }`}
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className={`absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ${
                  isRTL ? "right-3" : "left-3"
                }`}
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className={`w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-sm outline-none focus:border-[#b58a35] sm:w-44 ${
                  isRTL ? "pr-9 pl-3" : "pl-9 pr-3"
                }`}
              >
                <option value="all">{t("allStatuses")}</option>
                <option value="active">{t("active")}</option>
                <option value="pending">{t("pending")}</option>
                <option value="suspended">{t("suspended")}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-sm">
            <thead className="bg-[var(--background)] text-[var(--muted)]">
              <tr>
                {[
                  t("memberName"),
                  t("membershipNumber"),
                  t("store"),
                  t("phone"),
                  t("status"),
                  t("expiresAt"),
                  t("actions"),
                ].map((heading) => (
                  <th
                    key={heading}
                    className={`px-5 py-4 font-medium ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((member) => (
                <tr
                  key={member.id}
                  className="border-t border-[var(--border)] transition hover:bg-[var(--hover)]"
                >
                  <td className="px-5 py-4 font-semibold">
                    {member.name}
                  </td>

                  <td className="px-5 py-4 text-[var(--muted)]">
                    {member.membershipNumber}
                  </td>

                  <td className="px-5 py-4">{member.store}</td>

                  <td className="px-5 py-4" dir="ltr">
                    {member.phone}
                  </td>

                  <td className="px-5 py-4">
                    {statusBadge(member.status)}
                  </td>

                  <td className="px-5 py-4 text-[var(--muted)]">
                    {member.expiresAt}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        title={t("details")}
                        onClick={() => {
                          setSelectedMember(member);
                          setModal("details");
                        }}
                        className="rounded-lg p-2 text-blue-500 hover:bg-blue-500/10"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title={t("edit")}
                        onClick={() => openEditModal(member)}
                        className="rounded-lg p-2 text-[#b58a35] hover:bg-[#b58a35]/10"
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-[var(--muted)]"
                  >
                    {t("noResults")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--muted)]">
          {t("showing")} {filteredMembers.length} {t("of")} {members.length}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(modal === "add" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {modal === "add" ? t("addMember") : t("editMember")}
              </h2>

              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-2 hover:bg-[var(--hover)]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveMember} className="space-y-4">
              {[
                { key: "name", label: t("memberName") },
                { key: "fatherName", label: t("fatherName") },
                { key: "phone", label: t("phone") },
                { key: "membershipNumber", label: t("membershipNumber") },
                { key: "store", label: t("store") },
                { key: "address", label: t("address") },
              ].map((field) => (
                <div key={field.key}>
                  <label className="mb-2 block text-sm font-medium">
                    {field.label}
                  </label>

                  <input
                    required
                    value={form[field.key as keyof typeof form]}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        [field.key]: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#b58a35]"
                  />
                </div>
              ))}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {t("joinedAt")}
                  </label>
                  <input
                    type="date"
                    required
                    value={form.joinedAt}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        joinedAt: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#b58a35]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {t("expiresAt")}
                  </label>
                  <input
                    type="date"
                    required
                    value={form.expiresAt}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        expiresAt: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#b58a35]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="flex-1 rounded-xl border border-[var(--border)] py-3 text-sm"
                >
                  {t("cancel")}
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#b58a35] py-3 text-sm font-semibold text-white hover:bg-[#98712a]"
                >
                  {modal === "add" ? t("saveMember") : t("saveChanges")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {modal === "details" && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("memberDetails")}</h2>
              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-2 hover:bg-[var(--hover)]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-5 flex items-center gap-4">
              <div className="rounded-2xl bg-[#b58a35]/10 p-4 text-[#b58a35]">
                <Users size={28} />
              </div>

              <div>
                <h3 className="font-bold">{selectedMember.name}</h3>
                <div className="mt-2">
                  {statusBadge(selectedMember.status)}
                </div>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <DetailRow icon={<Users size={17} />} label={t("fatherName")} value={selectedMember.fatherName} />
              <DetailRow icon={<Phone size={17} />} label={t("phone")} value={selectedMember.phone} />
              <DetailRow icon={<CreditCard size={17} />} label={t("membershipNumber")} value={selectedMember.membershipNumber} />
              <DetailRow icon={<Store size={17} />} label={t("store")} value={selectedMember.store} />
              <DetailRow icon={<MapPin size={17} />} label={t("address")} value={selectedMember.address} />
              <DetailRow icon={<CalendarDays size={17} />} label={t("joinedAt")} value={selectedMember.joinedAt} />
              <DetailRow icon={<CalendarDays size={17} />} label={t("expiresAt")} value={selectedMember.expiresAt} />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {selectedMember.status !== "active" && (
                <button
                  onClick={() => changeStatus(selectedMember, "active")}
                  className="flex-1 rounded-xl bg-green-600 px-3 py-3 text-sm font-semibold text-white"
                >
                  {t("activate")}
                </button>
              )}

              {selectedMember.status !== "suspended" && (
                <button
                  onClick={() => changeStatus(selectedMember, "suspended")}
                  className="flex-1 rounded-xl bg-red-600 px-3 py-3 text-sm font-semibold text-white"
                >
                  {t("suspend")}
                </button>
              )}

              {selectedMember.status === "suspended" && (
                <button
                  onClick={() => changeStatus(selectedMember, "pending")}
                  className="flex-1 rounded-xl bg-amber-600 px-3 py-3 text-sm font-semibold text-white"
                >
                  {t("setPending")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
      <div className="flex items-center gap-2 text-[var(--muted)]">
        {icon}
        {label}
      </div>
      <span className="text-end font-medium">{value}</span>
    </div>
  );
}
