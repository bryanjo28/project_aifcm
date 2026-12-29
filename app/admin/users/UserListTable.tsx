"use client";

import { useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import type { Pagination, UserItem } from "./types";

type Props = {
  data: UserItem[];
  loading: boolean;
  pagination: Pagination;
  currentUserId?: string;
  onPrev?: () => void;
  onNext?: () => void;
  onRefresh?: () => void;
  onGrantAccess?: (user: UserItem) => void;
};

export default function UserListTable({
  data,
  loading,
  pagination,
  currentUserId,
  onPrev,
  onNext,
  onRefresh,
  onGrantAccess,
}: Props) {
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  const handleRoleChange = async (targetUser: UserItem, nextRole: "user" | "admin") => {
    if (nextRole === targetUser.role || updatingRoleId) return;

    const confirmed = window.confirm(
      `Ubah role ${targetUser.name} (${targetUser.email}) menjadi ${nextRole.toUpperCase()}?`
    );
    if (!confirmed) return;

    setUpdatingRoleId(String(targetUser.id));
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/user/${targetUser.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
        body: JSON.stringify({ role: nextRole }),
      });

      const json = (await res.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        message?: string;
      };

      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal mengubah role user.");
        return;
      }

      toast.success(`Role ${targetUser.name} berhasil diubah menjadi ${nextRole.toUpperCase()}.`);
      onRefresh?.();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat mengubah role user.");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  if (loading) {
    return (
      <div className="mt-3 space-y-2.5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-14 animate-pulse rounded-xl bg-[#F6F7F5]" />
        ))}
      </div>
    );
  }

  const page = pagination.page;
  const totalPages = Math.max(pagination.totalPages, 1);
  const total = pagination.total;

  return (
    <div className="mt-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#7B8779]">
          Page {page} / {totalPages} • Total {total} Users
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={!onRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw size={12} />
            Refresh
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={!onPrev || page <= 1}
            className="rounded-xl border border-[#E4E9E0] bg-white px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Prev
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!onNext || page >= totalPages}
            className="rounded-xl border border-[#E4E9E0] bg-white px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {!data.length ? (
        <div className="rounded-2xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-10 text-center">
          <p className="text-sm font-bold text-[#19241F]">Belum ada user.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#19241F]">
            <thead className="border-b border-[#E4E9E0] text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B8779]">
              <tr>
                <th className="py-3 pl-2 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Created</th>
                <th className="py-3 pr-3 text-right">Akses Kelas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EC]">
              {data.map((u) => {
                const statusStyle = u.isActive
                  ? "bg-[#ECFDF3] text-[#15803D]"
                  : "bg-[#FEF2F2] text-[#B91C1C]";

                const isSelf =
                  Boolean(currentUserId) && String(u.id) === String(currentUserId);
                const isUpdating = updatingRoleId === String(u.id);

                return (
                  <tr key={u.id} className="transition hover:bg-[#F6F7F5]">
                    <td className="py-3.5 pl-2 pr-4 font-bold">{u.name}</td>
                    <td className="py-3.5 pr-4 text-[#5C6B61]">{u.email}</td>
                    <td className="py-3.5 pr-4">
                      <select
                        aria-label={`Ubah role ${u.name}`}
                        value={u.role}
                        disabled={isSelf || isUpdating}
                        title={
                          isSelf
                            ? "Tidak bisa mengubah role akun sendiri"
                            : "Ubah role user"
                        }
                        onChange={(e) =>
                          void handleRoleChange(u, e.target.value as "user" | "admin")
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-extrabold capitalize outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          u.role === "admin"
                            ? "border-[#D7FF00]/60 bg-[#D7FF00]/15 text-[#D7FF00]"
                            : "border-white/15 bg-[#1E1E28] text-[#E4E4E7] hover:border-[#D7FF00]/50"
                        }`}
                      >
                        <option value="user" className="bg-[#14141A] text-white">
                          User
                        </option>
                        <option value="admin" className="bg-[#14141A] text-white">
                          Admin
                        </option>
                      </select>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${statusStyle}`}
                      >
                        {u.isActive ? "active" : "inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#6E7872]">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString("id-ID")
                        : "—"}
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <button
                        type="button"
                        onClick={() => onGrantAccess?.(u)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#1E1E28] px-3.5 py-2 text-xs font-bold text-[#F5F5F5] transition hover:border-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#101010]"
                      >
                        <KeyRound size={12} />
                        Kelola Akses
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
