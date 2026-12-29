"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu as MenuIcon,
  Pizza,
  PlusCircle,
  Receipt,
  Settings,
  Shield,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, dashboardPath, initials } from "@/lib/utils";
import { Skeleton } from "@/components/ui";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_BY_ROLE = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ListOrdered },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/menu", label: "My Menu Items", icon: UtensilsCrossed },
    { href: "/dashboard/vendor/menu/new", label: "Add Menu Item", icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ListOrdered },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: UtensilsCrossed },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
  ],
};

const ROLE_LABELS = {
  customer: "Pizza Lover",
  vendor: "Vendor",
  admin: "Admin",
};

function DashboardNav({ links, roleRoot, variant }) {
  const pathname = usePathname() || "";

  const isActive = (href) => {
    if (pathname === href) return true;
    // Avoid marking "Overview" active for all nested routes.
    if (href === roleRoot) return false;
    if (href === "/dashboard/vendor/menu") {
      return (
        pathname.startsWith(href) &&
        !pathname.startsWith("/dashboard/vendor/menu/new")
      );
    }
    return pathname.startsWith(href);
  };

  if (variant === "mobile") {
    return links.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
          isActive(link.href)
            ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
            : "text-zinc-600 hover:bg-orange-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
        )}
      >
        {link.label}
      </Link>
    ));
  }

  return links.map((link) => {
    const Icon = link.icon;
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          isActive(link.href)
            ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm"
            : "text-zinc-600 hover:bg-orange-50 hover:text-red-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-orange-300"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" /> {link.label}
      </Link>
    );
  });
}

function DashboardNavSkeleton({ variant, count = 5 }) {
  if (variant === "mobile") {
    return [...Array(count)].map((_, i) => (
      <Skeleton key={i} className="h-8 w-24 shrink-0 rounded-lg" />
    ));
  }
  return [...Array(count)].map((_, i) => (
    <Skeleton key={i} className="h-10 w-full rounded-xl" />
  ));
}

export default function DashboardShell({ children }) {
  const { user, loading, logout } = useAuth();

  const ready = !loading && Boolean(user);
  const role = user?.role || "customer";
  const links = ready ? NAV_BY_ROLE[role] || NAV_BY_ROLE.customer : [];
  const roleRoot = ready ? dashboardPath(role) : "/dashboard";

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
    // Use a full navigation so page-level auth guards do not race with the
    // intentional logout redirect back to the public home page.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  };

  return (
    <div className="flex min-h-screen w-full bg-orange-50/40 dark:bg-zinc-950">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-orange-100 bg-white md:flex dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-16 items-center gap-2 border-b border-orange-100 px-5 dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
              <Pizza className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
              Pizza<span className="text-red-600 dark:text-orange-400">Hub</span>
            </span>
          </Link>
        </div>

        <div className="border-b border-orange-100 p-4 dark:border-zinc-800">
          {ready ? (
            <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3 dark:bg-zinc-800/60">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-sm font-bold text-white">
                  {initials(user.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {user.name}
                </p>
                <p className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-orange-400">
                  {user.role === "admin" && <Shield className="h-3 w-3" />}
                  {user.role === "vendor" && <Store className="h-3 w-3" />}
                  {ROLE_LABELS[user.role] || user.role}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3 dark:bg-zinc-800/60">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {ready ? (
            <Suspense
              fallback={
                <DashboardNavSkeleton variant="sidebar" count={links.length} />
              }
            >
              <DashboardNav links={links} roleRoot={roleRoot} variant="sidebar" />
            </Suspense>
          ) : (
            <DashboardNavSkeleton variant="sidebar" count={5} />
          )}
        </nav>

        <div className="space-y-1 border-t border-orange-100 p-3 dark:border-zinc-800">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-orange-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Site
          </Link>
          {ready && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          )}
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-orange-100 bg-white/90 px-4 backdrop-blur sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2 md:hidden">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-orange-500 text-white">
                <Pizza className="h-4 w-4" />
              </span>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                Pizza<span className="text-red-600 dark:text-orange-400">Hub</span>
              </span>
            </Link>
          </div>
          <div className="hidden md:block">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:bg-zinc-800 dark:text-orange-300">
              <MenuIcon className="h-3.5 w-3.5" />{" "}
              {ready ? `${ROLE_LABELS[role] || role} Dashboard` : "Dashboard"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-orange-50 sm:inline-flex dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Back to Site
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Mobile nav */}
        <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b border-orange-100 bg-white px-3 py-2 md:hidden dark:border-zinc-800 dark:bg-zinc-900">
          {ready ? (
            <Suspense
              fallback={
                <DashboardNavSkeleton variant="mobile" count={links.length} />
              }
            >
              <DashboardNav links={links} roleRoot={roleRoot} variant="mobile" />
            </Suspense>
          ) : (
            <DashboardNavSkeleton variant="mobile" count={3} />
          )}
        </nav>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
