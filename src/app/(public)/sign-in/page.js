"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, LogIn, Pizza } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/utils";
import { Button, Card, Input } from "@/components/ui";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function SignInPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }
    if (!password) {
      toast.error("Please enter your password.");
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      router.push(dashboardPath(loggedIn.role));
    } catch (err) {
      toast.error(err.message || "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-orange-50 via-red-50 to-amber-50 px-4 py-12 dark:from-zinc-950 dark:via-zinc-900 dark:to-red-950/20">
      <Card className="w-full max-w-md p-7">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
            <Pizza className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            Welcome back to PizzaHub
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Sign in to order pizza or manage your store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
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
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            <LogIn className="h-4 w-4" /> Sign In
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
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="font-semibold text-red-600 hover:underline dark:text-orange-400">
            Sign Up
          </Link>
        </p>
      </Card>
    </div>
  );
}
