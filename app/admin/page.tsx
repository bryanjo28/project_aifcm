"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getCsrfToken } from "@/lib/csrf";
import AdminMainLayout, {
  adminSidebarItems,
} from "@/app/components/layout/AdminMainLayout";
import type { AdminTab } from "@/app/components/layout/AdminSidebar";

import OverviewPanel from "./OverviewPanel";
import { useProducts } from "./products/useProducts";
import ProductListTable from "./products/ProductListTable";
import ProductFormModal from "./products/ProductFormModal";
import { useUsers } from "./users/useUsers";
import UserListTable from "./users/UserListTable";
import GrantCourseAccessModal from "./users/GrantCourseAccessModal";
import type { UserItem } from "./users/types";
import type { Product } from "./products/types";
import GalleryPanel from "./gallery/GalleryPanel";
import GalleryFormModal from "./gallery/GalleryFormModal";
import type { GalleryItem } from "./gallery/types";
import OrdersPanel from "./orders/OrdersPanel";
import AgentPanel from "./agents/AgentPanel";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
};

function AdminPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [productPage, setProductPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [userSearch, setUserSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => { setUserSearch(searchText.trim()); setUserPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);
  const [openCreate, setOpenCreate] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [openGalleryModal, setOpenGalleryModal] = useState(false);
  const [editingGalleryItem, setEditingGalleryItem] =
    useState<GalleryItem | null>(null);
  const [galleryRefreshSignal, setGalleryRefreshSignal] = useState(0);
  const [grantingUser, setGrantingUser] = useState<UserItem | null>(null);

  const allowedTabs = adminSidebarItems.map((item) => item.key);
  const tabFromQuery = searchParams.get("tab");
  const activeTab: AdminTab =
    tabFromQuery && allowedTabs.includes(tabFromQuery as AdminTab)
      ? (tabFromQuery as AdminTab)
      : "overview";

  useEffect(() => {
    setSearchText("");
  }, [activeTab]);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BYPASS_DASHBOARD_AUTH === "true") {
      setUser({
        id: "dev-admin",
        name: "Dev Admin",
        email: "admin@local",
        role: "admin",
        isActive: true,
      });
      setCheckingAuth(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const response = await fetch(`${apiBaseUrl}/api/v1/user/me`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });

        const result = (await response.json()) as {
          ok: boolean;
          data?: AuthUser;
        };

        if (!response.ok || !result.data)
          throw new Error("Silakan login dulu.");

        if (result.data.role !== "admin") {
          toast.error("Halaman ini hanya untuk admin.");
          router.replace("/user");
          return;
        }

        setUser(result.data);
      } catch {
        toast.error("Silakan login dulu.");
        router.replace("/login");
      } finally {
        setCheckingAuth(false);
      }
    };

    void checkAuth();
  }, [router]);

  const shouldFetchProducts =
    !!user && !checkingAuth && activeTab === "products";
  const shouldFetchUsers = !!user && !checkingAuth && activeTab === "users";

  const {
    data: products,
    pagination,
    loading: productsLoading,
    refetch: refetchProducts,
  } = useProducts({
    page: productPage,
    limit: 10,
    enabled: shouldFetchProducts,
  });

  const {
    data: users,
    pagination: usersPagination,
    loading: usersLoading,
    refetch: refetchUsers,
  } = useUsers({
    page: userPage,
    limit: 10,
    enabled: shouldFetchUsers,
    search: userSearch,
  });

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }, [products, searchText]);

  const filteredUsers = users;

  const handleDeleteProduct = useCallback(
    async (product: Product) => {
      const confirmed = window.confirm(
        `Yakin mau hapus produk "${product.title}"?`
      );
      if (!confirmed) return;

      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
          "http://localhost:4000";

        const res = await fetch(`${apiBaseUrl}/api/v1/products/${product.id}`, {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": getCsrfToken(),
          },
        });

        const json = (await res.json()) as { ok: boolean; message?: string };

        if (!res.ok || !json.ok) {
          toast.error(json?.message ?? "Gagal menghapus produk.");
          return;
        }

        toast.success("Produk berhasil dihapus.");

        if (
          pagination &&
          pagination.totalPages > 1 &&
          products.length === 1 &&
          productPage > 1
        ) {
          setProductPage((prev) => prev - 1);
        }

        await refetchProducts();
      } catch (err) {
        console.error(err);
        toast.error("Terjadi error saat menghapus produk.");
      }
    },
    [pagination, productPage, products.length, refetchProducts]
  );

  const handleLogout = async () => {
    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
        "http://localhost:4000";

      await fetch(`${apiBaseUrl}/api/v1/user/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCsrfToken(),
        },
      });
    } finally {
      toast.success("Kamu sudah logout.");
      router.push("/login");
    }
  };

  const tabContent = useMemo(() => {
    if (activeTab === "overview") {
      return (
        <OverviewPanel
          onCreateProduct={() => {
            setEditingProduct(null);
            setOpenCreate(true);
          }}
          onOpenGalleryCreate={() => {
            router.push("/admin?tab=gallery");
            setEditingGalleryItem(null);
            setOpenGalleryModal(true);
          }}
        />
      );
    }

    if (activeTab === "products") {
      return (
        <ProductListTable
          data={filteredProducts}
          loading={productsLoading}
          pagination={pagination}
          onPrev={() => setProductPage((prev) => Math.max(prev - 1, 1))}
          onNext={() =>
            setProductPage((prev) =>
              prev < Math.max(pagination.totalPages, 1) ? prev + 1 : prev
            )
          }
          onRefresh={refetchProducts}
          onEdit={(product) => {
            setEditingProduct(product);
            setOpenCreate(true);
          }}
          onDelete={handleDeleteProduct}
          onOpen={(product) => router.push(`/admin/products/${product.id}`)}
        />
      );
    }

    if (activeTab === "gallery") {
      return (
        <GalleryPanel
          search={searchText}
          refreshSignal={galleryRefreshSignal}
          onEdit={(item) => {
            setEditingGalleryItem(item);
            setOpenGalleryModal(true);
          }}
        />
      );
    }

    if (activeTab === "agents") return <AgentPanel />;

    if (activeTab === "orders") {
      return <OrdersPanel />;
    }

    if (activeTab === "users") {
      return (
        <UserListTable
          data={filteredUsers}
          loading={usersLoading}
          pagination={usersPagination}
          currentUserId={user?.id}
          onPrev={() => setUserPage((prev) => Math.max(prev - 1, 1))}
          onNext={() =>
            setUserPage((prev) =>
              prev < Math.max(usersPagination.totalPages, 1) ? prev + 1 : prev
            )
          }
          onRefresh={refetchUsers}
          onGrantAccess={(targetUser) => setGrantingUser(targetUser)}
        />
      );
    }

    return (
      <div className="rounded-2xl border border-dashed border-[#111111]/20 bg-[#F7F6F2] p-8 text-center">
        <p className="text-sm font-bold text-[#111111]">
          Tab <span className="capitalize">{activeTab}</span> sedang disiapkan.
        </p>
        <p className="mt-1 text-xs text-[#6B6B63]">
          Untuk saat ini kelola course, galeri prompt, dan member lewat menu di sebelah kiri.
        </p>
      </div>
    );
  }, [
    activeTab,
    filteredProducts,
    filteredUsers,
    galleryRefreshSignal,
    handleDeleteProduct,
    pagination,
    productsLoading,
    refetchProducts,
    refetchUsers,
    router,
    searchText,
    usersLoading,
    usersPagination,
  ]);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-6 text-[#111111]">
        <p className="text-sm font-bold text-[#52524C]">
          Memeriksa sesi login...
        </p>
      </main>
    );
  }

  if (!user) return null;

  const primaryAction =
    activeTab === "products"
      ? {
          label: "+ Add New Product",
          onClick: () => {
            setEditingProduct(null);
            setOpenCreate(true);
          },
        }
      : activeTab === "gallery"
        ? {
            label: "+ Tambah Gaya",
            onClick: () => {
              setEditingGalleryItem(null);
              setOpenGalleryModal(true);
            },
          }
        : undefined;

  const showSearch =
    activeTab === "products" ||
    activeTab === "gallery" ||
    activeTab === "users";

  return (
    <>
      <AdminMainLayout
        activeTab={activeTab}
        user={user}
        onLogout={handleLogout}
        hideTopToolbar={activeTab === "overview" || activeTab === "agents"}
        hidePanelWrapper={activeTab === "overview" || activeTab === "agents"}
        searchValue={searchText}
        onSearchChange={showSearch ? setSearchText : undefined}
        searchPlaceholder={
          activeTab === "gallery"
            ? "Cari judul, kategori, atau style tag..."
            : activeTab === "users"
              ? "Cari nama atau email member..."
              : "Cari judul atau slug produk..."
        }
        primaryAction={primaryAction}
      >
        {tabContent}
      </AdminMainLayout>

      <ProductFormModal
        open={openCreate}
        product={editingProduct}
        onClose={() => {
          setOpenCreate(false);
          setEditingProduct(null);
        }}
        onSuccess={() => {
          setProductPage(1);
          void refetchProducts();
          setEditingProduct(null);
        }}
      />

      <GalleryFormModal
        open={openGalleryModal}
        item={editingGalleryItem}
        onClose={() => {
          setOpenGalleryModal(false);
          setEditingGalleryItem(null);
        }}
        onSuccess={() => {
          setGalleryRefreshSignal((prev) => prev + 1);
          setEditingGalleryItem(null);
        }}
      />

      <GrantCourseAccessModal
        open={Boolean(grantingUser)}
        user={grantingUser}
        onClose={() => setGrantingUser(null)}
      />
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F6F7F5] text-sm font-bold text-[#6E7872]">
          Memuat Admin Workspace...
        </main>
      }
    >
      <AdminPageContent />
    </Suspense>
  );
}
