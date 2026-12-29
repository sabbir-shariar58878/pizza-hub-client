import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button, Card } from "@/components/ui";

export const metadata = {
  title: "Payment Cancelled — PizzaHub",
};

export default function PaymentCancelPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 px-4 py-16 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/20">
      <Card className="w-full max-w-lg p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950">
          <XCircle className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          No worries — your checkout was cancelled and you have not been charged.
          You can upgrade to Premium anytime from your vendor dashboard.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/vendor/subscription">
            <Button>Back to Subscription</Button>
          </Link>
          <Link href="/dashboard/vendor">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
