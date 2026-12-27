"use client";

import type { Pagination, Product } from "./types";
import { ArrowUpRight, Pencil, RefreshCw, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
          Page {page} / {totalPages} • Total {total} Produk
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
          <p className="text-sm font-bold text-[#19241F]">Belum ada produk.</p>
          <p className="mt-1 text-xs text-[#6E7872]">
            Klik tombol &quot;+ Add New Product&quot; di kanan atas untuk membuat course atau produk digital pertama.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#19241F]">
            <thead className="border-b border-[#E4E9E0] text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B8779]">
              <tr>
                <th className="py-3 pl-2 pr-4">Thumbnail</th>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Views</th>
                <th className="py-3 pr-4">Sales</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EEF2EC]">
              {data.map((p) => {
                const statusStyle =
                  p.status === "active"
                    ? "bg-[#ECFDF3] text-[#15803D]"
                    : p.status === "draft"
                      ? "bg-[#FEF9C3] text-[#A16207]"
                      : "bg-[#FEF2F2] text-[#B91C1C]";

                return (
                  <tr
                    key={p.id}
                    className="group cursor-pointer transition hover:bg-[#F6F7F5]"
                    onClick={() => onOpen?.(p)}
                  >
                    <td className="py-3.5 pl-2 pr-4">
                      {p.thumbnail_url ? (
                        <img
                          src={p.thumbnail_url}
                          alt={p.title}
                          className="h-12 w-20 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded-xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] text-[10px] font-bold text-[#8B978F]">
                          NO IMG
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pl-2 pr-4">
                      <div className="flex items-center gap-1.5 font-bold text-[#19241F] group-hover:text-[#FF6935]">
                        <span>{p.title}</span>
                        <ArrowUpRight
                          size={14}
                          className="opacity-0 transition group-hover:opacity-100"
                        />
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#727874]">
                        <span>/{p.slug}</span>
                        {p.allow_guest_checkout ? (
                          <span className="rounded-full bg-[#D7FF00]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#19241F]">
                            /shop
                          </span>
                        ) : null}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold text-[#5C6B61]">
                      {p.category_names?.[0] ?? "—"}
                    </td>
                    <td className="py-3.5 pr-4 font-bold">
                      Rp {Number(p.price).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 pr-4 text-[#5C6B61]">
                      {p.total_views ?? 0}
                    </td>
                    <td className="py-3.5 pr-4 text-[#5C6B61]">
                      {p.total_sales ?? 0}
                    </td>
                    <td className="py-3.5 pl-2 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusStyle}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {p.allow_guest_checkout ? (
                          <button
                            type="button"
                            title="Salin link /shop produk ini"
                            aria-label={`Salin link /shop ${p.title}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              const url = `${window.location.origin}/shop?item=${encodeURIComponent(p.slug)}`;
                              void navigator.clipboard
                                .writeText(url)
                                .then(() => toast.success(`Link /shop disalin: ?item=${p.slug}`))
                                .catch(() => toast.error("Gagal menyalin link."));
                            }}
                            className="rounded-xl border border-[#D7FF00]/60 bg-[#D7FF00]/15 p-2 text-[#19241F] transition hover:bg-[#D7FF00]"
                          >
                            <Share2 size={15} />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          title="Edit produk"
                          aria-label={`Edit ${p.title}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            onEdit?.(p);
                          }}
                          className="rounded-xl border border-[#E4E9E0] bg-white p-2 text-[#4C5C52] transition hover:border-[#19241F] hover:bg-[#19241F] hover:text-white"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          title="Hapus produk"
                          aria-label={`Hapus ${p.title}`}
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
