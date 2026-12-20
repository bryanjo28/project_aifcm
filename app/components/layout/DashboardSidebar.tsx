"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Box, ChevronLeft, LogOut, Menu, PanelLeftOpen, X } from "lucide-react";

type SidebarUser = { name: string; email: string; role: "user" | "admin" };

export default function DashboardSidebar({
  title = "NO FACE LAB", user, onLogout, children,
}: { title?: string; user: SidebarUser; onLogout: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const drawerId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasVisible = useRef(false);
  const closing = useRef(false);
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");

  useEffect(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !sheet) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!dialog.open) return;
      if (entry.intersectionRatio >= 0.99) wasVisible.current = true;
      if (entry.intersectionRatio < 0.001 && (closing.current || wasVisible.current)) dialog.close();
    }, { root: dialog, threshold: [0, 0.001, 0.99, 1] });
    observer.observe(sheet);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches && dialog.open) dialog.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => { observer.disconnect(); desktop.removeEventListener("change", closeOnDesktop); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller || dialog.open) return;
    closing.current = false;
    wasVisible.current = false;
    dialog.showModal();
    setOpen(true);
    // Initialize off-screen on every browser, including Safari and Firefox.
    scroller.scrollTo({ left: scroller.scrollWidth, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (dialog.open && !closing.current) scroller.scrollTo({ left: 0, behavior: "auto" });
    }));
  };

  const closeDrawer = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    closing.current = true;
    if (scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1) dialogRef.current?.close();
    else scroller.scrollTo({ left: scroller.scrollWidth, behavior: "auto" });
  };

  const brand = (
    <Link href="/" className="sidebar-brand" aria-label="NO FACE LAB">
      <span className="sidebar-brand-mark">
        <img
          src="/brand/nofacelab-mascot.webp"
          alt="NO FACE LAB"
          className="h-full w-full object-cover"
        />
      </span>
      <span data-sidebar-label><strong>{title}</strong><small>{title === "Creator Studio" ? "Admin Workspace" : "AI • Faceless Lab"}</small></span>
    </Link>
  );
  const account = (
    <div className="sidebar-account">
      <div className="sidebar-profile" title={`${user.name} - ${user.email}`}>
        <span className="sidebar-avatar" aria-hidden="true">{initials}</span>
        <div data-sidebar-label className="min-w-0">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <p className="truncate text-xs text-[#7C807E]">{user.email}</p>
        </div>
      </div>
      <button type="button" onClick={onLogout} className="sidebar-logout" aria-label="Keluar dari akun" title="Keluar dari akun">
        <LogOut size={18} aria-hidden="true" /><span data-sidebar-label>Keluar</span>
      </button>
      <div
        data-sidebar-label
        className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-[#71717A]"
      >
        <span className="font-mono font-bold text-white/50">v1.0.0</span>
        <div className="flex items-center gap-2">
          <Link href="/terms" className="hover:text-[#D7FF00]">Terms</Link>
          <span>•</span>
          <Link href="/privacy" className="hover:text-[#D7FF00]">Privacy</Link>
        </div>
      </div>
    </div>
  );

  return (
    <aside className="dashboard-sidebar" data-collapsed={collapsed}>
      <header className="sidebar-mobile-header">
        {brand}
        <button type="button" className="sidebar-icon-button" aria-expanded={open} aria-controls={drawerId} aria-label="Buka menu navigasi" onClick={openDrawer}><Menu size={21} aria-hidden="true" /></button>
      </header>
      <div className="sidebar-desktop">
        <div className="sidebar-desktop-header">
          {brand}
          <button type="button" className="sidebar-icon-button sidebar-collapse" aria-expanded={!collapsed} aria-controls={`${drawerId}-desktop`} aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"} title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <PanelLeftOpen size={19} /> : <ChevronLeft size={19} />}
          </button>
        </div>
        <div id={`${drawerId}-desktop`} className="sidebar-navigation">{children}</div>
        {account}
      </div>
      <dialog ref={dialogRef} id={drawerId} className="sidebar-drawer" aria-label="Menu navigasi" onClose={() => setOpen(false)} onCancel={(event) => { if (event.cancelable) { event.preventDefault(); closeDrawer(); } }} onClick={(event) => { if (!sheetRef.current?.contains(event.target as Node)) closeDrawer(); }}>
        <div ref={scrollerRef} className="sidebar-drawer-scroller" onScroll={(event) => {
          const width = sheetRef.current?.offsetWidth || 1;
          dialogRef.current?.style.setProperty("--drawer-backdrop", String(Math.max(0, 1 - event.currentTarget.scrollLeft / width)));
        }}>
          <div ref={sheetRef} className="sidebar-drawer-sheet">
            <div className="sidebar-drawer-header">
              {brand}
              <button type="button" autoFocus className="sidebar-icon-button" aria-label="Tutup menu navigasi" onClick={closeDrawer}><X size={20} aria-hidden="true" /></button>
            </div>
            <div className="sidebar-navigation" onClick={(event) => { if ((event.target as HTMLElement).closest("a, button")) closeDrawer(); }}>{children}</div>
            <div onClick={(event) => { if ((event.target as HTMLElement).closest("button")) closeDrawer(); }}>{account}</div>
          </div>
        </div>
      </dialog>
    </aside>
  );
}
