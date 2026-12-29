"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
import MenuItemCard from "@/components/MenuItemCard";
import { Button, Card, EmptyState, Input, Select, Skeleton } from "@/components/ui";

function sanitizeCategory(value) {
  return value && MENU_CATEGORIES.includes(value) ? value : "";
}

export default function MenuBrowser() {
  const searchParams = useSearchParams();
  const categoryParam = sanitizeCategory(searchParams.get("category"));
  const searchParam = searchParams.get("search") || "";

  const [search, setSearch] = useState(searchParam);
  const [category, setCategory] = useState(categoryParam);
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  // Keep filters in sync when the URL query changes while this page stays mounted.
  useEffect(() => {
    setCategory(categoryParam);
    setSearch(searchParam);
  }, [categoryParam, searchParam]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        setLoading(true);
        setError("");
        try {
          const params = new URLSearchParams();
          if (search.trim()) params.set("search", search.trim());
          if (category) params.set("category", category);
          if (location.trim()) params.set("location", location.trim());
          if (sort) params.set("sort", sort);
          const qs = params.toString();
          const data = await apiFetch(`/api/menu${qs ? `?${qs}` : ""}`, {
            signal: controller.signal,
          });
          setItems(data.items || []);
        } catch (err) {
          if (err?.name === "AbortError") return;
          setError(err.message || "Failed to load menu.");
          setItems([]);
        } finally {
          setLoading(false);
        }
      },
      search || location ? 350 : 0
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, location, sort, reloadTick]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setCategory("");
    setLocation("");
    setSort("");
  }, []);

  const hasFilters = Boolean(search || category || location || sort);

  return (
    <>
      <Card className="mb-8 p-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pizza, description, location..."
              className="pl-9"
              aria-label="Search menu"
            />
          </div>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by location..."
            aria-label="Filter by location"
          />
          <div className="flex gap-2">
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort menu"
            >
              <option value="">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Select>
            {hasFilters && (
              <Button
                variant="ghost"
                size="md"
                onClick={clearFilters}
                className="shrink-0 px-3"
                aria-label="Clear filters"
                title="Clear filters"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="mb-4 flex items-center justify-between gap-2 text-sm text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4" />
          {loading ? "Loading menu..." : `${items.length} item${items.length === 1 ? "" : "s"} found`}
        </span>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="flex h-full flex-col overflow-hidden">
              <Skeleton className="h-44 w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-9 w-full" />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon="😕"
          title="Could not load the menu"
          description={error}
          action={
            <Button onClick={() => setReloadTick((t) => t + 1)}>Try Again</Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="🍕"
          title="No pizzas match your filters"
          description="Try clearing your search or choosing a different category or location."
          action={
            hasFilters ? <Button onClick={clearFilters}>Clear Filters</Button> : null
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </>
  );
}
