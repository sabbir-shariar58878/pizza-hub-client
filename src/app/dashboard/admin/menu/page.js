"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Pizza, Search, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { MENU_CATEGORIES, MENU_STATUSES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/utils";
import {
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
  Select,
  StatusBadge,
} from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function AdminMenuPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchItems = async (signal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (category) params.set("category", category);
      const qs = params.toString();
      const data = await apiFetch(`/api/admin/menu${qs ? `?${qs}` : ""}`, {
        signal,
      });
      setItems(data.items || []);
    } catch (err) {
      if (err?.name === "AbortError") return;
      toast.error(err.message || "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => fetchItems(controller.signal), search ? 350 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, category]);

  const changeStatus = async (id, nextStatus) => {
    setBusyId(id);
    try {
      const data = await apiFetch(`/api/admin/menu/${id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...data.item } : item
        )
      );
      toast.success(`Item marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (id) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/menu/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Menu item deleted.");
    } catch (err) {
      toast.error(err.message || "Failed to delete item.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Manage Menu Items
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Approve, reject, deactivate, or remove vendor menu items.
        </p>
      </div>

      <Card className="grid gap-4 p-4 md:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, description, location..."
            className="pl-9"
            aria-label="Search menu items"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {MENU_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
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
      </Card>

      {loading ? (
        <PageLoader label="Loading menu items..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon="🍕"
          title="No menu items found"
          description="Try adjusting the search or filters."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item._id} className="p-4">
              <div className="flex flex-wrap items-start gap-4">
                {item.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.images[0]}
                    alt={item.itemName}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-400 dark:bg-zinc-800">
                    <Pizza className="h-9 w-9" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100">
                      {item.itemName}
                    </h3>
                    <StatusBadge status={item.status} />
                    {item.vendorSubscriptionPlan === "premium" && (
                      <span className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-2 py-0.5 text-xs font-bold text-amber-950">
                        Premium vendor
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                    <span>
                      Vendor:{" "}
                      <strong className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {item.vendorBusinessName || item.vendorName || "—"}
                      </strong>
                    </span>
                    <span>Category: {item.category}</span>
                    <span>Location: {item.location}</span>
                    <span className="font-bold text-red-600 dark:text-orange-400">
                      {formatPrice(item.price)}
                    </span>
                    <span>Added {formatDate(item.createdAt)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status !== "approved" && (
                    <Button
                      size="sm"
                      variant="success"
                      disabled={busyId === item._id}
                      onClick={() => changeStatus(item._id, "approved")}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  )}
                  {item.status !== "rejected" && (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busyId === item._id}
                      onClick={() => changeStatus(item._id, "rejected")}
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  )}
                  {item.status !== "inactive" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === item._id}
                      onClick={() => changeStatus(item._id, "inactive")}
                    >
                      Inactive
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busyId === item._id}
                    onClick={() => removeItem(item._id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default withDashboardGuard(AdminMenuPage, "admin");
