"use client";

import Link from "next/link";
import DashboardSidebar from "./DashboardSidebar";
import {
  Calendar,
  LayoutGrid,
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
    <DashboardSidebar title="Creator Studio" user={user} onLogout={onLogout}>
      <nav aria-label="Menu admin" className="sidebar-nav">
        <p className="sidebar-nav-caption" data-sidebar-label>WORKSPACE</p>
        {items.map((item) => {
          const Icon = tabIcons[item.key];
          return (
            <Link key={item.key} href={`/admin?tab=${item.key}`} data-nav-item
              aria-label={item.label} title={item.label}
              aria-current={item.key === activeTab ? "page" : undefined} className="sidebar-nav-item">
              <span className="sidebar-nav-icon"><Icon size={19} aria-hidden="true" /></span>
              <span data-sidebar-label className="min-w-0"><strong>{item.label}</strong><small>{item.hint}</small></span>
            </Link>
          );
        })}
      </nav>
    </DashboardSidebar>
  );
}
