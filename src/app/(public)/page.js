"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  CreditCard,
  Pizza,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CATEGORY_META, MENU_CATEGORIES } from "@/lib/constants";
import MenuItemCard from "@/components/MenuItemCard";
import { Button, Card, EmptyState, Skeleton } from "@/components/ui";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5 },
};

const WHY = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description:
      "Fresh out of the oven and delivered hot to your door by local pizza vendors.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Vendors",
    description:
      "Every menu item is reviewed by our admin team before it goes live.",
  },
  {
    icon: Sparkles,
    title: "Curated Menu",
    description:
      "From classic margherita to gourmet specialties, find exactly what you crave.",
  },
  {
    icon: Clock,
    title: "Live Order Status",
    description:
      "Track your order from pending to accepted with a clear status timeline.",
  },
];

const STEPS = [
  {
    icon: Search,
    title: "Browse the Menu",
    description: "Search by name, filter by category or location, and sort by price.",
  },
  {
    icon: UtensilsCrossed,
    title: "Pick Your Pizza",
    description: "View item details, vendor info, and choose your favorite slice.",
  },
  {
    icon: CreditCard,
    title: "Place Your Order",
    description: "Add your delivery date and address — no online payment required.",
  },
  {
    icon: Store,
    title: "Vendor Accepts",
    description: "Your vendor accepts the order and prepares it fresh for delivery.",
  },
];

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/menu", { token: null })
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load featured items.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featured = items.slice(0, 6);

  return (
    <div className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/30">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-900/20" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-red-200/40 blur-3xl dark:bg-red-900/20" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-3 py-1 text-xs font-semibold text-red-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-orange-300">
              <Pizza className="h-3.5 w-3.5" /> Fresh from local pizzerias
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-white">
              Hot &amp; Fresh Pizza{" "}
              <span className="bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
                Delivered
              </span>{" "}
              to Your Door
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300">
              Discover handcrafted pizzas, sides and desserts from trusted local
              vendors. Browse, order in seconds, and track every slice from oven to
              doorstep.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/menu">
                <Button size="lg">
                  Explore Pizza Menu <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="lg" variant="outline">
                  Become a Vendor
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 pt-2 text-sm text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-emerald-500" /> Admin-approved menus
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-orange-500" /> Local delivery
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="relative flex aspect-square items-center justify-center rounded-full bg-gradient-to-br from-red-500 via-orange-500 to-amber-400 p-6 shadow-2xl">
              <div className="flex h-full w-full items-center justify-center rounded-full border-8 border-dashed border-amber-200/70 bg-gradient-to-br from-amber-100 to-orange-200 dark:from-zinc-800 dark:to-zinc-900">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="mx-auto mb-3 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-lg"
                  >
                    <Pizza className="h-16 w-16" />
                  </motion.div>
                  <p className="text-2xl font-extrabold text-zinc-800 dark:text-zinc-100">
                    Fresh &amp; Hot
                  </p>
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                    Baked to order
                  </p>
                </div>
              </div>
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-2 top-8 rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm font-bold text-zinc-800 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                🍕 Premium Vendors
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-2 bottom-10 rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm font-bold text-zinc-800 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                ⚡ Fast Ordering
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-600 dark:text-orange-400">
              Popular right now
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-white">
              Featured Menu Items
            </h2>
          </div>
          <Link href="/menu">
            <Button variant="outline">
              View Full Menu <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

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
            title="Could not load featured items"
            description={error}
            action={
              <Link href="/menu">
                <Button>Browse Menu</Button>
              </Link>
            }
          />
        ) : featured.length === 0 ? (
          <EmptyState
            icon="🍕"
            title="No approved pizzas yet"
            description="Vendors are adding their menus. Check back soon for hot and fresh pizza!"
            action={
              <Link href="/sign-up">
                <Button>Join as a Vendor</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, i) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="h-full"
              >
                <MenuItemCard item={item} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-orange-50/60 py-16 dark:bg-zinc-900/40">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-red-600 dark:text-orange-400">
              Something for everyone
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-white">
              Explore Pizza Categories
            </h2>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MENU_CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <Link href={`/menu?category=${encodeURIComponent(cat)}`}>
                  <Card className="group flex h-full flex-col gap-3 p-5 transition-all hover:-translate-y-1 hover:border-red-200 hover:shadow-lg dark:hover:border-red-900">
                    <span className="text-3xl">{CATEGORY_META[cat].emoji}</span>
                    <h3 className="text-lg font-bold text-zinc-900 group-hover:text-red-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                      {cat}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {CATEGORY_META[cat].blurb}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-red-600 dark:text-orange-400">
                      Browse <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-red-600 dark:text-orange-400">
            Made for pizza lovers
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-white">
            Why Choose PizzaHub?
          </h2>
        </motion.div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="h-full"
            >
              <Card className="flex h-full flex-col gap-3 p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-red-600 to-orange-500 py-16 text-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-10 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-orange-100">
              Simple &amp; delicious
            </p>
            <h2 className="mt-1 text-3xl font-extrabold">How PizzaHub Works</h2>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <div className="flex h-full flex-col gap-3 rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-red-600">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-extrabold text-white/30">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-orange-50/90">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div {...fadeUp} className="mt-10 text-center">
            <Link href="/menu">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-red-700 hover:bg-orange-50"
              >
                Explore Pizza Menu <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
