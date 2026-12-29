"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Pizza, Store, UserPlus, Heart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, dashboardPath } from "@/lib/utils";
import { Button, Card, Input } from "@/components/ui";
import GoogleAuthButton from "@/components/GoogleAuthButton";

function validatePassword(password) {
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  return null;
}

export default function SignUpPage() {
  const { user, loading, register } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter your full name.");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return toast.error("Please enter a valid email address.");
    }
    if (role === "vendor" && !businessName.trim()) {
      return toast.error("Please enter your business name.");
    }
    const pwError = validatePassword(password);
    if (pwError) return toast.error(pwError);
    if (password !== confirm) return toast.error("Passwords do not match.");

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
      };
      const created = await register(payload);
      toast.success(`Welcome to PizzaHub, ${created.name}!`);
      router.push(dashboardPath(created.role));
    } catch (err) {
      toast.error(err.message || "Sign up failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-orange-50 via-red-50 to-amber-50 px-4 py-12 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/20">
      <Card className="w-full max-w-lg p-7">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
            <Pizza className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            Create your PizzaHub account
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Join as a pizza lover or open your own pizza store.
          </p>
        </div>

        <div className="mb-5">
          <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            I want to join as
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-semibold transition-all",
                role === "customer"
                  ? "border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-orange-300"
                  : "border-orange-100 text-zinc-600 hover:border-orange-300 dark:border-zinc-700 dark:text-zinc-300"
              )}
            >
              <Heart className="h-5 w-5" />
              Pizza Lover (Customer)
            </button>
            <button
              type="button"
              onClick={() => setRole("vendor")}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-semibold transition-all",
                role === "vendor"
                  ? "border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-orange-300"
                  : "border-orange-100 text-zinc-600 hover:border-orange-300 dark:border-zinc-700 dark:text-zinc-300"
              )}
            >
              <Store className="h-5 w-5" />
              Vendor
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            label="Full Name"
            placeholder="Jane Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          {role === "vendor" && (
            <Input
              id="businessName"
              label="Business Name"
              placeholder="Mario's Pizzeria"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Min 6, A-Z, a-z"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-8 text-zinc-400 hover:text-zinc-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Input
              id="confirm"
              type={showPassword ? "text" : "password"}
              label="Confirm Password"
              placeholder="Repeat password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Password must be at least 6 characters with one uppercase and one
            lowercase letter.
          </p>
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            <UserPlus className="h-4 w-4" /> Create Account
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-orange-100 dark:bg-zinc-800" />
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            or
          </span>
          <span className="h-px flex-1 bg-orange-100 dark:bg-zinc-800" />
        </div>

        <GoogleAuthButton
          onSuccess={(u) => {
            router.push(dashboardPath(u.role));
          }}
        />

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-red-600 hover:underline dark:text-orange-400">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}
