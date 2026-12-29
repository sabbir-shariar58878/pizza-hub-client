"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DashboardGuard } from "@/components/DashboardGuard";
import MenuItemForm from "@/components/MenuItemForm";
import { Button, EmptyState, PageLoader } from "@/components/ui";

function EditMenuItemContent({ id }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiFetch("/api/menu/vendor/mine")
      .then((data) => {
        if (!active) return;
        const found = (data.items || []).find((i) => String(i._id) === String(id));
        if (!found) {
          setError("Menu item not found in your menu.");
        } else {
          setItem(found);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load menu item.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading menu item..." />;
  if (error || !item) {
    return (
      <EmptyState
        icon="🍕"
        title="Could not load this item"
        description={error || "Menu item not found."}
        action={
          <Link href="/dashboard/vendor/menu">
            <Button>Back to My Menu</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/dashboard/vendor/menu"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-red-600 dark:hover:text-orange-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Menu
        </Link>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Edit Menu Item
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Update the details of your menu item.
        </p>
      </div>
      <MenuItemForm item={item} />
    </div>
  );
}

export default function EditMenuItemClient({ id }) {
  return (
    <DashboardGuard role="vendor">
      <EditMenuItemContent id={id} />
    </DashboardGuard>
  );
}
