"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Crown, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

const FEATURES = [
  { label: "Active menu items", free: "Up to 3", premium: "Unlimited" },
  { label: "Public listing", free: "Standard", premium: "Priority + Featured" },
  { label: "Premium vendor badge", free: false, premium: true },
  { label: "Order management", free: true, premium: true },
  { label: "Admin-approved menu", free: true, premium: true },
];

function VendorSubscriptionPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const isPremium = user?.subscriptionPlan === "premium";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/stripe/create-checkout-session", {
        method: "POST",
      });
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("Stripe did not return a checkout URL.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to start checkout.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Subscription
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Grow your store with PizzaHub Vendor Premium.
        </p>
      </div>

      <Card
        className={`flex flex-wrap items-center justify-between gap-4 p-5 ${
          isPremium
            ? "border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 dark:border-amber-800 dark:from-amber-950/30 dark:to-orange-950/20"
            : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isPremium
                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                : "bg-orange-100 text-orange-600 dark:bg-zinc-800"
            }`}
          >
            {isPremium ? <Crown className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
          </span>
          <div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Current plan</p>
            <p className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 dark:text-white">
              {isPremium ? "Premium" : "Free"}
              <Badge variant={isPremium ? "premium" : "default"}>
                {isPremium ? "active" : "free tier"}
              </Badge>
            </p>
            {isPremium && user?.subscriptionExpiresAt && (
              <p className="text-xs text-zinc-500">
                Active until {formatDate(user.subscriptionExpiresAt)}
              </p>
            )}
          </div>
        </div>
        {!isPremium && (
          <Button size="lg" loading={loading} onClick={handleUpgrade}>
            <Crown className="h-4 w-4" /> Upgrade to Premium
          </Button>
        )}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex h-full flex-col p-6">
          <p className="text-sm font-bold uppercase tracking-wider text-zinc-400">
            Free
          </p>
          <p className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-white">
            $0<span className="text-base font-medium text-zinc-400">/month</span>
          </p>
          <ul className="mt-5 flex-1 space-y-3 text-sm">
            {FEATURES.map((f) => (
              <li key={f.label} className="flex items-center justify-between gap-3">
                <span className="text-zinc-600 dark:text-zinc-300">{f.label}</span>
                {typeof f.free === "boolean" ? (
                  f.free ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <X className="h-4 w-4 text-zinc-300" />
                  )
                ) : (
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">
                    {f.free}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Button variant="outline" className="w-full" disabled>
              {isPremium ? "Previously on Free" : "Current Plan"}
            </Button>
          </div>
        </Card>

        <Card className="relative flex h-full flex-col overflow-hidden border-amber-300 p-6 shadow-md dark:border-amber-800">
          <div className="absolute right-4 top-4">
            <Badge variant="premium" className="gap-1">
              <Crown className="h-3 w-3" /> Best Value
            </Badge>
          </div>
          <p className="text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Premium
          </p>
          <p className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-white">
            $19.99<span className="text-base font-medium text-zinc-400">/month</span>
          </p>
          <ul className="mt-5 flex-1 space-y-3 text-sm">
            {FEATURES.map((f) => (
              <li key={f.label} className="flex items-center justify-between gap-3">
                <span className="text-zinc-600 dark:text-zinc-300">{f.label}</span>
                {typeof f.premium === "boolean" ? (
                  f.premium ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <X className="h-4 w-4 text-zinc-300" />
                  )
                ) : (
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">
                    {f.premium}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Button
              className="w-full"
              loading={loading}
              disabled={isPremium}
              onClick={handleUpgrade}
            >
              {isPremium ? (
                <>
                  <Check className="h-4 w-4" /> Premium Active
                </>
              ) : (
                <>
                  <Crown className="h-4 w-4" /> Upgrade to Premium
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      <Card className="p-5 text-sm text-zinc-500 dark:text-zinc-400">
        Checkout is securely handled by Stripe. Premium activates automatically once
        Stripe confirms payment via webhook — the success page alone never activates
        Premium.
      </Card>
    </div>
  );
}

export default withDashboardGuard(VendorSubscriptionPage, "vendor");
