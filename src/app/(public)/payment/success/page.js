import { Suspense } from "react";
import PaymentSuccessContent from "./PaymentSuccessContent";
import { Card, Skeleton } from "@/components/ui";

export const metadata = {
  title: "Payment Successful — PizzaHub",
};

function PaymentSuccessSkeleton() {
  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 px-4 py-16 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/20">
      <Card className="w-full max-w-lg p-8 text-center">
        <Skeleton className="mx-auto mb-4 h-16 w-16 rounded-full" />
        <Skeleton className="mx-auto h-8 w-64" />
        <div className="mx-auto mt-3 max-w-sm space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="mx-auto h-4 w-4/5" />
        </div>
        <Skeleton className="mx-auto mt-5 h-14 w-full rounded-xl" />
        <div className="mt-7 flex justify-center gap-3">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessSkeleton />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
