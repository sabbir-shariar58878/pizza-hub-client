import { Suspense } from "react";
import MenuBrowser from "./MenuBrowser";
import { Card, Skeleton } from "@/components/ui";

export const metadata = {
  title: "Browse Pizza Menu — PizzaHub",
  description:
    "Search by name, filter by category or location, and sort by price to find your next pizza on PizzaHub.",
};

function MenuBrowserSkeleton() {
  return (
    <>
      <Card className="mb-8 p-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </Card>

      <div className="mb-4 flex items-center gap-2">
        <Skeleton className="h-4 w-4 rounded-md" />
        <Skeleton className="h-4 w-32" />
      </div>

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
    </>
  );
}

export default function MenuPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-red-600 dark:text-orange-400">
          Fresh &amp; delicious
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-white">
          Browse Pizza Menu
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          Search by name, filter by category or location, and sort by price. All
          items shown are approved by our team.
        </p>
      </div>

      <Suspense fallback={<MenuBrowserSkeleton />}>
        <MenuBrowser />
      </Suspense>
    </div>
  );
}
