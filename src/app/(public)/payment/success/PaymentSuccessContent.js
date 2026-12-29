"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Crown } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 px-4 py-16 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/20">
      <Card className="w-full max-w-lg p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Thank you for upgrading to PizzaHub Vendor Premium. Your subscription is
          activated as soon as Stripe confirms the payment via webhook.
        </p>
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          <span className="flex items-center justify-center gap-1.5 font-semibold">
            <Crown className="h-4 w-4" /> Premium unlocks unlimited menu items
          </span>
        </div>
        {sessionId && (
          <p className="mt-4 break-all text-xs text-zinc-400">
            Checkout session: {sessionId}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/vendor/subscription">
            <Button>View Subscription</Button>
          </Link>
          <Link href="/dashboard/vendor">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
