"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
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

export default function OrdersPanel({ compact = false }: { compact?: boolean }) {
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [summary, setSummary] = useState<OrdersSummary>({
    total_orders: 0,
    paid_orders: 0,
    pending_orders: 0,
    total_revenue: 0,
  });
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingCode, setSyncingCode] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      const res = await fetch(`${apiBaseUrl}/api/v1/orders`, {
        credentials: "include",
        cache: "no-store",
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: AdminOrderItem[];
        summary?: OrdersSummary;
      };

      if (!res.ok || !json.ok) throw new Error("Gagal memuat transaksi");
      if (res.ok && json.ok) {
        setOrders(json.data ?? []);
        if (json.summary) setSummary(json.summary);
      }
    } catch (error) {
      console.error(error);
      setError(true);
      toast.error("Gagal memuat daftar order.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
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

  if (error) return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm">
      <p>Data penjualan belum bisa dimuat.</p>
      <button type="button" onClick={() => void loadOrders()} className="mt-3 font-bold underline">Coba lagi</button>
    </div>
  );

  return (
    <div className="space-y-5">
      {compact ? <Link href="/admin?tab=orders" className="inline-flex text-xs font-bold text-[#FF5C28] underline">Lihat semua transaksi →</Link> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#111111]/12 bg-[#111111] p-4 text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/65">
            Pendapatan dari Transaksi Lunas
          </p>
          <p className="mt-2 text-2xl font-black">
            {loading ? "Memuat..." : `Rp ${summary.total_revenue.toLocaleString("id-ID")}`}
          </p>
        </div>
        <div className="rounded-2xl border border-[#111111]/12 bg-[#F7F6F2] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B6B63]">
            Order Lunas
          </p>
          <p className="mt-2 text-2xl font-black text-[#15803D]">
            {loading ? "—" : summary.paid_orders}
          </p>
        </div>
        <div className="rounded-2xl border border-[#111111]/12 bg-[#F7F6F2] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B6B63]">
            Menunggu Bayar
          </p>
          <p className="mt-2 text-2xl font-black text-[#A16207]">
            {loading ? "—" : summary.pending_orders}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#6B6B63]">
          {loading ? "Memuat transaksi..." : compact ? `${Math.min(orders.length, 5)} transaksi terbaru · ${summary.total_orders} total transaksi` : `Total ${summary.total_orders} Transaksi`}
        </p>
        <button
          type="button"
          onClick={() => void loadOrders()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#6B6B63]">Memuat data order...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-8 text-center">
          <p className="text-sm font-bold text-[#111111]">Belum ada transaksi.</p>
          <p className="mt-1 text-xs text-[#6B6B63]">
            Transaksi checkout dari member lewat Sumopod akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div tabIndex={0} role="region" aria-label="Daftar transaksi" className="max-h-[32rem] overflow-auto rounded-xl focus-visible:outline-2 focus-visible:outline-[#FF5C28]">
          <table className="w-full min-w-[640px] text-left text-sm text-[#111111]">
            <caption className="sr-only">{compact ? "Lima transaksi terbaru" : "Riwayat transaksi member"}</caption>
            <thead className="sticky top-0 z-10 bg-white border-b-2 border-[#111111]/12 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#6B6B63]">
              <tr>
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 pr-4">Member</th>
                <th className="py-3 pr-4">Produk</th>
                <th className="py-3 pr-4">Nominal</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/8">
              {(compact ? orders.slice(0, 5) : orders).map((order) => {
                const statusStyle =
                  order.status === "paid"
                    ? "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]"
                    : order.status === "pending"
                      ? "bg-[#FEF9C3] text-[#A16207] border-[#FDE047]"
                      : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";

                return (
                  <tr key={order.id} className="transition hover:bg-[#F7F6F2]">
                    <td className="py-3.5 pr-4 font-mono text-xs font-bold">
                      {order.order_code}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-bold">{order.user_name ?? "-"}</p>
                      <p className="text-xs text-[#6B6B63]">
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
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${statusStyle}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {!compact && order.status === "pending" ? (
                        <button
                          type="button"
                          disabled={syncingCode === order.order_code}
                          onClick={() => void handleMarkPaid(order.order_code)}
                          className="rounded-full border border-[#111111] bg-[#FF5C28] px-3 py-1 text-xs font-extrabold text-white transition hover:bg-[#E24A19] disabled:opacity-50"
                        >
                          {syncingCode === order.order_code
                            ? "Memproses..."
                            : "Tandai Lunas"}
                        </button>
                      ) : (
                        <span className="text-xs text-[#85857D]">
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
    </div>
  );
}
