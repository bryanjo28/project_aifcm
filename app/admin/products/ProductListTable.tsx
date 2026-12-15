"use client";

import type { Pagination, Product } from "./types";
import { ArrowUpRight, Pencil, RefreshCw, Trash2 } from "lucide-react";

type Props = {
  data: Product[];
  loading: boolean;
  pagination: Pagination;
  onPrev?: () => void;
  onNext?: () => void;
  onRefresh?: () => void;

  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  onOpen?: (product: Product) => void;
};

export default function ProductListTable({
  data,
  loading,
  pagination,
  onPrev,
  onNext,
  onRefresh,
  onEdit,
  onDelete,
  onOpen,
}: Props) {
  if (loading) {
    return (
      <p className="mt-4 text-sm font-medium text-[#6B6B63]">
        Memuat daftar produk...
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
          Page {page} / {totalPages} • Total {total} Produk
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
          <p className="text-sm font-bold text-[#111111]">Belum ada produk.</p>
          <p className="mt-1 text-xs text-[#6B6B63]">
            Klik tombol &quot;+ Add New&quot; di kanan atas untuk membuat course atau produk digital pertama.
          </p>
        </div>
      ) : (
        <div tabIndex={0} role="region" aria-label="Daftar produk" className="max-w-full overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-[#FF5C28]">
          <table className="w-full min-w-[640px] text-left text-sm text-[#111111]">
            <thead className="border-b-2 border-[#111111]/12 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#6B6B63]">
              <tr>
                <th className="py-3 pr-4">Thumbnail</th>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Views</th>
                <th className="py-3 pr-4">Sales</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#111111]/8">
              {data.map((p) => {
                const statusStyle =
                  p.status === "active"
                    ? "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]"
                    : p.status === "draft"
                      ? "bg-[#FEF9C3] text-[#A16207] border-[#FDE047]"
                      : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";

                return (
                  <tr
                    key={p.id}
                    className="group cursor-pointer transition hover:bg-[#F7F6F2]"
                    onClick={() => onOpen?.(p)}
                  >
                    <td className="py-3.5 pr-4">
                      {p.thumbnail_url ? (
                        <img
                          src={p.thumbnail_url}
                          alt={p.title}
                          className="h-12 w-20 rounded-xl border border-[#111111]/12 bg-[#F7F6F2] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded-xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] text-[10px] font-bold text-[#85857D]">
                          NO IMG
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-1.5 font-bold text-[#111111] group-hover:text-[#FF5C28]">
                        <span>{p.title}</span>
                        <ArrowUpRight
                          size={14}
                          className="opacity-0 transition group-hover:opacity-100"
                        />
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B6B63]">/{p.slug}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold text-[#52524C]">
                      {p.category_names?.[0] ?? "—"}
                    </td>
                    <td className="py-3.5 pr-4 font-bold">
                      {Number(p.price).toLocaleString("id-ID")} {p.currency}
                    </td>
                    <td className="py-3.5 pr-4 text-[#52524C]">
                      {p.total_views ?? 0}
                    </td>
                    <td className="py-3.5 pr-4 text-[#52524C]">
                      {p.total_sales ?? 0}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${statusStyle}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          title="Edit produk"
                          onClick={(event) => {
                            event.stopPropagation();
                            onEdit?.(p);
                          }}
                          className="rounded-xl border border-[#111111]/15 bg-white p-2 text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          title="Hapus produk"
                          onClick={(event) => {
                            event.stopPropagation();
                            onDelete?.(p);
                          }}
                          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-2 text-[#B91C1C] transition hover:border-[#B91C1C] hover:bg-[#B91C1C] hover:text-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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
