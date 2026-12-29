"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Pizza,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, dashboardPath, initials } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
];

function navLinkClass(active) {
  return cn(
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-orange-300"
      : "text-zinc-600 hover:bg-orange-50 hover:text-red-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
  );
}

function ActiveNavLink({ href, children }) {
  const pathname = usePathname() || "";
  return (
    <Link href={href} className={navLinkClass(pathname === href)}>
      {children}
    </Link>
  );
}

function NavLinkFallback({ href, children }) {
  return (
    <Link href={href} className={navLinkClass(false)}>
      {children}
    </Link>
  );
}

function SuspenseNavLink({ href, children }) {
  return (
    <Suspense fallback={<NavLinkFallback href={href}>{children}</NavLinkFallback>}>
      <ActiveNavLink href={href}>{children}</ActiveNavLink>
    </Suspense>
  );
}

function CloseMenusOnNavigate({ onNavigate }) {
  const pathname = usePathname();
  useEffect(() => {
    onNavigate();
  }, [pathname, onNavigate]);
  return null;
}

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const closeMenus = useCallback(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
    setDropdownOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
      <Suspense fallback={null}>
        <CloseMenusOnNavigate onNavigate={closeMenus} />
      </Suspense>

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
            <Pizza className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Pizza<span className="text-red-600 dark:text-orange-400">Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {PUBLIC_LINKS.map((l) => (
            <SuspenseNavLink key={l.href} href={l.href}>
              {l.label}
            </SuspenseNavLink>
          ))}
          {!loading && user && (
            <SuspenseNavLink href={dashboardPath(user.role)}>
              Dashboard
            </SuspenseNavLink>
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {!loading && !user && (
            <>
              <Link
                href="/sign-in"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-orange-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-red-700 hover:to-orange-600"
              >
                Sign Up
              </Link>
            </>
          )}
          {!loading && user && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-orange-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-zinc-700 shadow-sm hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-xs font-bold text-white">
                    {initials(user.name)}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-orange-100 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="border-b border-orange-100 px-3 py-2 dark:border-zinc-800">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">{user.email}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-orange-400">
                      {user.role}
                    </p>
                  </div>
                  <Link
                    href={dashboardPath(user.role)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-orange-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-orange-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Settings className="h-4 w-4" /> Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-orange-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-orange-100 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((l) => (
              <SuspenseNavLink key={l.href} href={l.href}>
                {l.label}
              </SuspenseNavLink>
            ))}
            {!loading && !user && (
              <>
                <SuspenseNavLink href="/sign-in">Sign In</SuspenseNavLink>
                <SuspenseNavLink href="/sign-up">Sign Up</SuspenseNavLink>
              </>
            )}
            {!loading && user && (
              <>
                <SuspenseNavLink href={dashboardPath(user.role)}>
                  Dashboard
                </SuspenseNavLink>
                <SuspenseNavLink href="/dashboard/profile">
                  Profile Settings
                </SuspenseNavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
