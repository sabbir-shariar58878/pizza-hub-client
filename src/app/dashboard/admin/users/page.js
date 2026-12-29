"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, initials } from "@/lib/utils";
import {
  Badge,
  Card,
  EmptyState,
  Input,
  PageLoader,
  Select,
} from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (role) params.set("role", role);
        const qs = params.toString();
        const data = await apiFetch(`/api/admin/users${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });
        setUsers(data.users || []);
      } catch (err) {
        if (err?.name === "AbortError") return;
        toast.error(err.message || "Failed to load users.");
      } finally {
        setLoading(false);
      }
    }, search ? 350 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, role]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Read-only directory of all PizzaHub accounts.
        </p>
      </div>

      <Card className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or business..."
            className="pl-9"
            aria-label="Search users"
          />
        </div>
        <Select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Filter by role"
        >
          <option value="">All Roles</option>
          <option value="vendor">Vendors</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </Select>
      </Card>

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10 text-orange-400" />}
          title="No users found"
          description="Try a different search term or role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-orange-100 bg-orange-50/70 text-xs uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Business</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100 dark:divide-zinc-800">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-orange-50/40 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.image}
                            alt={u.name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-xs font-bold text-white">
                            {initials(u.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                            {u.name}
                          </p>
                          <p className="truncate text-xs text-zinc-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          u.role === "admin"
                            ? "pending"
                            : u.role === "vendor"
                            ? "fee"
                            : "default"
                        }
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "vendor" ? (
                        <Badge variant={u.subscriptionPlan === "premium" ? "premium" : "default"}>
                          {u.subscriptionPlan || "free"}
                        </Badge>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                      {u.businessName || <span className="text-zinc-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {formatDate(u.createdAt)}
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

export default withDashboardGuard(AdminUsersPage, "admin");
