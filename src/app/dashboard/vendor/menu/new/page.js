"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MenuItemForm from "@/components/MenuItemForm";
import { withDashboardGuard } from "@/components/DashboardGuard";

function AddMenuItemPage() {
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
          Add Menu Item
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          New items are submitted as pending until an admin approves them.
        </p>
      </div>
      <MenuItemForm />
    </div>
  );
}

export default withDashboardGuard(AddMenuItemPage, "vendor");
