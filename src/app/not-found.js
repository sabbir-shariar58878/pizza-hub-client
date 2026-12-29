import Link from "next/link";
import { Pizza } from "lucide-react";

export const metadata = {
  title: "Page Not Found — PizzaHub",
};

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-red-100 text-red-500 dark:from-zinc-800 dark:to-zinc-700">
        <Pizza className="h-12 w-12" />
      </div>
      <p className="text-6xl font-extrabold text-red-600 dark:text-orange-400">404</p>
      <h1 className="mt-3 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Oops! This slice is missing.
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
        The page you are looking for might have been removed, had its name changed,
        or is temporarily unavailable.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:from-red-700 hover:to-orange-600"
      >
        Back to Home
      </Link>
    </div>
  );
}
