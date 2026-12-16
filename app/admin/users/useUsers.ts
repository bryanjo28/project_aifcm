"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Pagination, UserItem, UsersResponse } from "./types";

type UseUsersOptions = {
  enabled: boolean;
  page: number;
  limit?: number;
  search?: string;
};

const getApiBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

const normalizeUsers = (raw: unknown): UserItem[] => {
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      id: (row.id as string | number | undefined) ?? "",
      name: (row.name as string | undefined) ?? "-",
      email: (row.email as string | undefined) ?? "-",
      role: ((row.role as string | undefined) ?? "user") as UserItem["role"],
      isActive: Boolean(row.isActive ?? row.is_active ?? true),
      createdAt: (row.createdAt as string | undefined) ?? (row.created_at as string | undefined) ?? null,
      updatedAt: (row.updatedAt as string | undefined) ?? (row.updated_at as string | undefined) ?? null,
    };
  });
};

const safeNumber = (value: unknown, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const useUsers = ({ enabled, page, limit = 10, search = "" }: UseUsersOptions) => {
  const [items, setItems] = useState<UserItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page,
    limit,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!enabled) return;

    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    try {
      const requestInit: RequestInit = {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        signal: controller.signal,
      };
      const apiBase = getApiBaseUrl();
      const params = new URLSearchParams({ page: String(page), limit: String(limit), search });
      const userPath = `/api/v1/user?${params}`;

      const res = await fetch(`${apiBase}${userPath}`, requestInit);

      const json = (await res.json()) as UsersResponse;
      if (controller.signal.aborted) return;
      if (!res.ok || !json.ok) throw new Error(json.message ?? "Gagal memuat user.");
      const data = (json.data ?? {}) as Record<string, unknown>;

      const normalizedUsers = normalizeUsers(data.items ?? data.users ?? json.data);
      const rawPagination = (json.pagination ?? data.pagination ?? {}) as Record<string, unknown>;

      const nextPage = safeNumber(rawPagination.page, page);
      const nextLimit = safeNumber(rawPagination.limit, limit);
      const nextTotal = safeNumber(rawPagination.total, normalizedUsers.length);
      const nextTotalPages =
        safeNumber(rawPagination.totalPages, 0) ||
        (nextLimit > 0 ? Math.ceil(nextTotal / nextLimit) : 0);

      setItems(normalizedUsers);
      setPagination({
        page: nextPage,
        limit: nextLimit,
        total: nextTotal,
        totalPages: nextTotalPages,
      });
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error(err);
      setItems([]);
      setPagination({
        page,
        limit,
        total: 0,
        totalPages: 0,
      });
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [enabled, page, limit, search]);

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setLoading(false);
      return;
    }

    void fetchUsers();
    return () => activeRequest.current?.abort();
  }, [enabled, fetchUsers]);

  return {
    items,
    data: items,
    loading,
    pagination,
    refetch: fetchUsers,
  };
};
