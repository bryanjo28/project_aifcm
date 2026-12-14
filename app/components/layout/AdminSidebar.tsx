"use client";

import Link from "next/link";
import {
  Calendar,
  LayoutGrid,
  LogOut,
  Package,
  Receipt,
  Sparkles,
  Users,
} from "lucide-react";

export type AdminTab =
  | "overview"
  | "products"
  | "gallery"
  | "users"
  | "orders"
  | "sessions";

type SidebarItem = {
  key: AdminTab;
  label: string;
  hint: string;
};

interface Props {
  activeTab: AdminTab;
  items: SidebarItem[];
  user: {
    name: string;
    email: string;
    role: "user" | "admin";
  };
  onLogout: () => void;
}

const tabIcons: Record<AdminTab, typeof LayoutGrid> = {
  overview: LayoutGrid,
  products: Package,
  gallery: Sparkles,
  users: Users,
  orders: Receipt,
  sessions: Calendar,
};

export default function AdminSidebar({
  activeTab,
  items,
  user,
  onLogout,
}: Props) {
  return (
    <aside className="flex h-full flex-col border-b border-[#111111]/12 bg-[#FFFFFF] p-5 md:border-b-0 md:border-r md:p-6">
      <div className="flex items-center justify-between border-b border-[#111111]/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF5C28]" />
            <p className="text-xs font-extrabold tracking-[0.22em] text-[#111111]">
              CREATOR STUDIO
            </p>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#6B6B63]">
            Workspace & Course CMS
          </p>
        </div>
      </div>

      <nav className="mt-5 space-y-1.5">
        {items.map((item) => {
          const isActive = item.key === activeTab;
          const Icon = tabIcons[item.key];
          return (
            <Link
              key={item.key}
              href={`/admin?tab=${item.key}`}
              className={`group flex items-start gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                isActive
                  ? "border-[#111111] bg-[#111111] text-[#F7F6F2] shadow-[3px_3px_0px_#FF5C28]"
                  : "border-transparent bg-transparent text-[#111111] hover:border-[#111111]/15 hover:bg-[#F7F6F2]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                  isActive
                    ? "bg-[#FF5C28] text-white"
                    : "bg-[#F2F0E8] text-[#111111] group-hover:bg-[#111111] group-hover:text-white"
                }`}
              >
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <p
                  className={`text-sm font-bold leading-tight ${
                    isActive ? "text-white" : "text-[#111111]"
                  }`}
                >
                  {item.label}
                </p>
                <p
                  className={`mt-0.5 truncate text-xs ${
                    isActive ? "text-white/70" : "text-[#6B6B63]"
                  }`}
                >
                  {item.hint}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-2xl border border-[#111111]/12 bg-[#F7F6F2] p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-bold text-[#111111]">
              {user.name}
            </p>
            <span className="shrink-0 rounded-full bg-[#FF5C28]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FF5C28]">
              {user.role}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs text-[#6B6B63]">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#111111]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </aside>
  );
}
