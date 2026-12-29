import Link from "next/link";
import { Mail, MapPin, Phone, Pizza } from "lucide-react";
import XLogo from "@/components/XLogo";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
              <Pizza className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold text-zinc-900 dark:text-white">
              Pizza<span className="text-red-600 dark:text-orange-400">Hub</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            Hot, fresh pizza from local vendors delivered to your door. Discover
            your new favorite slice and order in seconds.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
            <li>
              <Link href="/" className="hover:text-red-600">Home</Link>
            </li>
            <li>
              <Link href="/menu" className="hover:text-red-600">Browse Menu</Link>
            </li>
            <li>
              <Link href="/sign-in" className="hover:text-red-600">Sign In</Link>
            </li>
            <li>
              <Link href="/sign-up" className="hover:text-red-600">Sign Up</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            Vendors
          </h3>
          <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
            <li>
              <Link href="/sign-up" className="hover:text-red-600">Become a Vendor</Link>
            </li>
            <li>
              <Link href="/dashboard/vendor" className="hover:text-red-600">Vendor Dashboard</Link>
            </li>
            <li>
              <Link href="/dashboard/vendor/subscription" className="hover:text-red-600">Premium Plan</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            Contact
          </h3>
          <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-red-500" /> hello@pizzahub.example
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-red-500" /> +1 (555) 218-9876
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-red-500" /> 42 Crust Street, Slice City
            </li>
          </ul>
          <div className="mt-4 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 text-zinc-700 transition-colors hover:bg-zinc-900 hover:text-white dark:border-zinc-700 dark:text-zinc-200"
            >
              <XLogo className="h-4 w-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 text-xs font-bold text-zinc-700 transition-colors hover:bg-pink-600 hover:text-white dark:border-zinc-700 dark:text-zinc-200"
            >
              IG
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 text-xs font-bold text-zinc-700 transition-colors hover:bg-blue-600 hover:text-white dark:border-zinc-700 dark:text-zinc-200"
            >
              f
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-orange-100 py-5 text-center text-xs text-zinc-400 dark:border-zinc-800">
        © 2026 PizzaHub. All rights reserved. Made with 🍕
      </div>
    </footer>
  );
}
