"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Crown, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import MenuItemCard from "@/components/MenuItemCard";
import { Button, Card, EmptyState, PageLoader } from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function VendorMenuPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/menu/vendor/mine");
      setItems(data.items || []);
    } catch (err) {
      toast.error(err.message || "Failed to load your menu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await apiFetch(`/api/menu/${id}`, { method: "DELETE" });
      toast.success("Menu item deleted.");
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      toast.error(err.message || "Failed to delete menu item.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading your menu..." />;

  const activeCount = items.filter((i) =>
    ["pending", "approved"].includes(i.status)
  ).length;
  const isPremium = user?.subscriptionPlan === "premium";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            My Menu Items
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {isPremium
              ? "Premium plan: unlimited active menu items."
              : `Free plan: ${activeCount}/3 active items (pending + approved).`}
          </p>
        </div>
        <Link href="/dashboard/vendor/menu/new">
          <Button>
            <PlusCircle className="h-4 w-4" /> Add Menu Item
          </Button>
        </Link>
      </div>

      {!isPremium && activeCount >= 3 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          <span className="flex items-center gap-2">
            <Crown className="h-4 w-4" /> You have reached the free plan limit of 3
            active items.
          </span>
          <Link href="/dashboard/vendor/subscription">
            <Button size="sm" variant="secondary">
              Upgrade to Premium
            </Button>
          </Link>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon="🍕"
          title="Your menu is empty"
          description="Add your first pizza or side. Admin approval is required before it appears publicly."
          action={
            <Link href="/dashboard/vendor/menu/new">
              <Button>
                <PlusCircle className="h-4 w-4" /> Add Menu Item
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="flex h-full flex-col gap-3">
              <div className="flex-1">
                <MenuItemCard item={item} showStatus />
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/vendor/menu/${item._id}/edit`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                </Link>
                <Button
                  variant="danger"
                  loading={deletingId === item._id}
                  onClick={() => handleDelete(item._id)}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
              </div>
              {item.status === "pending" && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  Waiting for admin approval.
                </p>
              )}
              {item.status === "rejected" && (
                <p className="text-xs text-red-600">
                  Rejected by admin. Edit and it will stay hidden until approved.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default withDashboardGuard(VendorMenuPage, "vendor");
