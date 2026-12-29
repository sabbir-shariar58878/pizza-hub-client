"use client";

import { Check, Clock, PackageCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function OrderStatusTimeline({ status }) {
  const finalRejected = status === "rejected";
  const finalCancelled = status === "cancelled";

  const steps = [
    {
      key: "placed",
      label: "Order Placed",
      done: true,
      active: false,
      icon: Check,
    },
    {
      key: "pending",
      label: "Awaiting Vendor",
      done: status === "accepted" || finalRejected || finalCancelled,
      active: status === "pending",
      icon: Clock,
    },
    {
      key: "accepted",
      label: "Accepted",
      done: status === "accepted",
      active: false,
      icon: PackageCheck,
    },
    {
      key: "final",
      label: finalRejected
        ? "Rejected"
        : finalCancelled
        ? "Cancelled"
        : "Completed",
      done: finalRejected || finalCancelled,
      active: status === "accepted",
      error: finalRejected || finalCancelled,
      icon: finalRejected || finalCancelled ? XCircle : PackageCheck,
    },
  ];

  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-0">
      {steps.map((step, idx) => {
        const Icon = step.icon;
        const activeColor = step.error
          ? "bg-red-600 text-white"
          : step.done || step.active
          ? "bg-emerald-600 text-white"
          : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500";
        return (
          <li key={step.key} className="flex flex-1 items-center gap-2">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                  activeColor
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-xs font-semibold",
                  step.error
                    ? "text-red-600 dark:text-red-400"
                    : step.done || step.active
                    ? "text-zinc-800 dark:text-zinc-100"
                    : "text-zinc-400"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 hidden h-0.5 flex-1 sm:block",
                  step.done ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-800"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
