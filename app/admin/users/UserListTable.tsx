"use client";

import { KeyRound, RefreshCw } from "lucide-react";
import type { Pagination, UserItem } from "./types";

type Props = {
  data: UserItem[];
  loading: boolean;
  pagination: Pagination;
  onPrev?: () => void;
  onNext?: () => void;
  onRefresh?: () => void;
  onGrantAccess?: (user: UserItem) => void;
};

export default function UserListTable({
  data,
  loading,
  pagination,
  onPrev,
  onNext,
  onRefresh,
  onGrantAccess,
}: Props) {
  if (loading) {
    return (
      <p className="mt-4 text-sm font-medium text-[#6B6B63]">
        Memuat daftar user...
      </p>
    );
  }

  const page = pagination.page;
  const totalPages = Math.max(pagination.totalPages, 1);
  const total = pagination.total;

  return (
    <div className="mt-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#6B6B63]">
          Page {page} / {totalPages} • Total {total} Users
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={!onRefresh}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw size={12} />
            Refresh
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={!onPrev || page <= 1}
            className="rounded-full border border-[#111111]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Prev
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!onNext || page >= totalPages}
            className="rounded-full border border-[#111111]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {!data.length ? (
        <div className="rounded-2xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-8 text-center">
          <p className="text-sm font-bold text-[#111111]">Belum ada user.</p>
        </div>
      ) : (
        <div tabIndex={0} role="region" aria-label="Daftar member" className="max-w-full overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-[#FF5C28]">
          <table className="w-full min-w-[640px] text-left text-sm text-[#111111]">
            <thead className="border-b-2 border-[#111111]/12 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#6B6B63]">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Created</th>
                <th className="py-3 text-right">Akses Kelas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/8">
              {data.map((u) => {
                const statusStyle = u.isActive
                  ? "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]"
                  : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";

                const roleStyle =
                  u.role === "admin"
                    ? "bg-[#FFF0EB] text-[#FF5C28] border-[#FFD4C6]"
                    : "bg-[#F2F0E8] text-[#111111] border-[#111111]/15";

                return (
                  <tr key={u.id} className="transition hover:bg-[#F7F6F2]">
                    <td className="py-3.5 pr-4 font-bold">{u.name}</td>
                    <td className="py-3.5 pr-4 text-[#52524C]">{u.email}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${roleStyle}`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusStyle}`}
                      >
                        {u.isActive ? "active" : "inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#6B6B63]">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString("id-ID")
                        : "—"}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onGrantAccess?.(u)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#FF5C28] hover:bg-[#FF5C28]"
                      >
                        <KeyRound size={12} />
                        Beri Akses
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
