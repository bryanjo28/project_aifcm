"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock, RefreshCw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";

type AdminOrderItem = {
  id: number;
  order_code: string;
  user_id: number;
  user_name?: string;
  user_email?: string;
  product_id: number;
  product_title?: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: "pending" | "paid" | "failed" | "expired" | "cancelled";
  paid_at: string | null;
  created_at: string;
};

type OrdersSummary = {
  total_orders: number;
  paid_orders: number;
  pending_orders: number;
  total_revenue: number;
};

export default function OrdersPanel() {
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const [summary, setSummary] = useState<OrdersSummary>({
    total_orders: 0,
    paid_orders: 0,
    pending_orders: 0,
    total_revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [syncingCode, setSyncingCode] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/orders?page=${page}&limit=25`, {
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: AdminOrderItem[];
        summary?: OrdersSummary;
        pagination?: { total: number; totalPages: number };
      };

      if (controller.signal.aborted) return;
      if (res.ok && json.ok) {
        setOrders(json.data ?? []);
        if (json.summary) setSummary(json.summary);
        setTotalPages(json.pagination?.totalPages ?? 0);
        setTotal(json.pagination?.total ?? 0);
        setError(null);
      } else {
        throw new Error("Gagal memuat daftar order.");
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      setError("Gagal memuat daftar order. Coba refresh kembali.");
      toast.error("Gagal memuat daftar order.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadOrders();
    return () => activeRequest.current?.abort();
  }, [loadOrders]);

  const handleMarkPaid = async (orderCode: string) => {
    setSyncingCode(orderCode);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(
        `${apiBaseUrl}/api/v1/orders/${encodeURIComponent(orderCode)}/mark-paid`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "x-csrf-token": getCsrfToken(),
          },
        }
      );

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
      };

      if (!res.ok || !json.ok) {
        toast.error(json?.message ?? "Gagal menandai lunas.");
        return;
      }

      toast.success(json.message ?? `Order ${orderCode} ditandai lunas!`);
      await loadOrders();
    } catch (error) {
      console.error(error);
      toast.error("Terjadi error saat update order.");
    } finally {
      setSyncingCode(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#19241F] p-4 text-white">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/65">
              Total Revenue (Paid)
            </p>
            <Wallet size={15} className="text-[#FF6935]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">
            Rp {summary.total_revenue.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E9E0] bg-[#F6F7F5] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
              Order Lunas
            </p>
            <CheckCircle2 size={15} className="text-[#15803D]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#15803D]">
            {summary.paid_orders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E9E0] bg-[#F6F7F5] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B8779]">
              Menunggu Bayar
            </p>
            <Clock size={15} className="text-[#A16207]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#A16207]">
            {summary.pending_orders}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#7B8779]">
          Total {summary.total_orders} Transaksi
        </p>
        <button
          type="button"
          onClick={() => void loadOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E9E0] bg-[#F6F7F5] px-3 py-1.5 text-xs font-bold text-[#19241F] transition hover:border-[#BFCDB5] hover:bg-[#EEF4EB]"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {error ? <p role="alert" className="rounded-xl border border-red-400 p-4 text-sm">{error}</p> : loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 animate-pulse rounded-xl bg-[#F6F7F5]" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3DEC9] bg-[#F6F7F5] p-10 text-center">
          <p className="text-sm font-bold text-[#19241F]">Belum ada transaksi.</p>
          <p className="mt-1 text-xs text-[#6E7872]">
            Transaksi checkout QRIS dari member lewat Sumopod akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#19241F]">
            <thead className="border-b border-[#E4E9E0] text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B8779]">
              <tr>
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 pr-4">Member</th>
                <th className="py-3 pr-4">Produk</th>
                <th className="py-3 pr-4">Nominal</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EC]">
              {orders.map((order) => {
                const statusStyle =
                  order.status === "paid"
                    ? "bg-[#ECFDF3] text-[#15803D]"
                    : order.status === "pending"
                      ? "bg-[#FEF9C3] text-[#A16207]"
                      : "bg-[#FEF2F2] text-[#B91C1C]";

                return (
                  <tr key={order.id} className="transition hover:bg-[#F6F7F5]">
                    <td className="py-3.5 pr-4 font-mono text-xs font-bold text-[#19241F]">
                      {order.order_code}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-bold">{order.user_name ?? "-"}</p>
                      <p className="text-xs text-[#6E7872]">
                        {order.user_email ?? ""}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold">
                      {order.product_title ?? "-"}
                    </td>
                    <td className="py-3.5 pr-4 font-bold">
                      Rp {Number(order.amount).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusStyle}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {order.status === "pending" ? (
                        <button
                          type="button"
                          disabled={syncingCode === order.order_code}
                          onClick={() => void handleMarkPaid(order.order_code)}
                          className="rounded-xl bg-[#FF6935] px-3.5 py-2 text-xs font-bold text-white shadow-[0_4px_12px_rgba(255,105,53,0.22)] transition hover:bg-[#EB5726] disabled:opacity-50"
                        >
                          {syncingCode === order.order_code
                            ? "Memproses..."
                            : "Tandai Lunas"}
                        </button>
                      ) : (
                        <span className="text-xs text-[#7B8779]">
                          {order.paid_at
                            ? new Date(order.paid_at).toLocaleDateString("id-ID")
                            : "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span>{total} transaksi · Halaman {page} dari {Math.max(1, totalPages)}</span>
        <div className="flex gap-2">
          <button type="button" disabled={loading || page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-xl border px-3 py-2 disabled:opacity-40">Sebelumnya</button>
          <button type="button" disabled={loading || !!error || page >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-xl border px-3 py-2 disabled:opacity-40">Berikutnya</button>
        </div>
      </div>
    </div>
  );
}
