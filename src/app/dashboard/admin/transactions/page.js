"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lock, Receipt } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import {
  Badge,
  Card,
  EmptyState,
  PageLoader,
  StatusBadge,
} from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/admin/transactions")
      .then((data) => {
        if (active) setTransactions(data.transactions || []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load transactions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading transactions..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Transactions
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          <Lock className="h-3.5 w-3.5" /> Read-only vendor subscription payment
          records.
        </p>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-10 w-10 text-orange-400" />}
          title="No transactions yet"
          description="Vendor Premium subscription payments will appear here after Stripe confirms them."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-orange-100 bg-orange-50/70 text-xs uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">Vendor</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Stripe Session</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100 dark:divide-zinc-800">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-orange-50/40 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {t.vendorBusinessName || t.vendorName || "Vendor"}
                      </p>
                      <p className="text-xs text-zinc-500">{t.vendorEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={t.plan === "premium" ? "premium" : "default"}>
                        {t.plan}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                      ${(Number(t.amount) || 0).toFixed(2)}{" "}
                      <span className="text-xs uppercase text-zinc-400">
                        {t.currency}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 font-mono text-xs text-zinc-500">
                      {t.stripeSessionId}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {formatDateTime(t.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default withDashboardGuard(AdminTransactionsPage, "admin");
