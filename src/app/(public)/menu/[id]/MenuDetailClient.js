"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  Crown,
  MapPin,
  MessageSquare,
  Pizza,
  Store,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Input,
  PageLoader,
  Textarea,
} from "@/components/ui";

function todayString() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function MenuDetailClient({ id }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [minDate, setMinDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const preventedRef = useRef(false);

  useEffect(() => {
    setMinDate(todayString());
  }, []);

  // Reload-safe auth guard: wait for auth loading before redirecting.
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/sign-in");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    setLoading(true);
    setError("");
    apiFetch(`/api/menu/${id}`)
      .then((data) => {
        if (!active) return;
        const fetched = data.item;
        if (
          user.role === "vendor" &&
          String(fetched.vendorId) !== String(user._id)
        ) {
          if (!preventedRef.current) {
            preventedRef.current = true;
            toast.error("Vendors cannot view details or order another vendor's pizza.");
          }
          router.replace("/menu");
          return;
        }
        setItem(fetched);
        setActiveImage(0);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 403) {
          if (!preventedRef.current) {
            preventedRef.current = true;
            toast.error(err.message);
          }
          router.replace("/menu");
          return;
        }
        if (err.status === 401) {
          router.replace("/sign-in");
          return;
        }
        setItem(null);
        setError(err.message || "Failed to load this menu item.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, authLoading, user, router]);

  if (authLoading || (!user && loading)) {
    return <PageLoader label="Checking your session..." />;
  }
  if (!user) {
    return <PageLoader label="Redirecting to sign in..." />;
  }
  if (loading) {
    return <PageLoader label="Loading pizza details..." />;
  }
  if (error || !item) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950">
          <Pizza className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Pizza not available
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {error || "We could not find this menu item."}
        </p>
        <Link href="/menu" className="mt-6 inline-block">
          <Button>Back to Menu</Button>
        </Link>
      </div>
    );
  }

  const images = Array.isArray(item.images) ? item.images : [];
  const isPremium = item.vendorSubscriptionPlan === "premium";
  const isVendor = user.role === "vendor";
  const isAdmin = user.role === "admin";
  const isSelfOrder = String(user._id) === String(item.vendorId);
  const canOrder = user.role === "customer" && !isSelfOrder;

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!canOrder) return;
    if (!deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error("Please enter a delivery address.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/orders", {
        method: "POST",
        body: {
          itemId: item._id,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        },
      });
      toast.success("Order placed! The vendor will review it shortly.");
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err.message || "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-red-600 dark:text-zinc-300 dark:hover:text-orange-400"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Menu
      </Link>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Images */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden">
            <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-orange-100 to-red-100 dark:from-zinc-800 dark:to-zinc-700">
              {images[activeImage] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={images[activeImage]}
                  alt={item.itemName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Pizza className="h-24 w-24 text-orange-400" />
              )}
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <Badge className="bg-white/90 text-orange-800 backdrop-blur dark:bg-zinc-900/90 dark:text-orange-300">
                  {item.category}
                </Badge>
                {isPremium && (
                  <Badge variant="premium" className="gap-1">
                    <Crown className="h-3 w-3" /> Premium Vendor
                  </Badge>
                )}
              </div>
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                      idx === activeImage
                        ? "border-red-500"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`${item.itemName} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </Card>

          <div className="mt-6">
            <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              {item.itemName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-500" /> {item.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Store className="h-4 w-4 text-red-500" />
                {item.vendorBusinessName || item.vendorName || "PizzaHub Vendor"}
              </span>
            </div>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
              {item.description}
            </p>
            <p className="mt-4 text-3xl font-extrabold text-red-600 dark:text-orange-400">
              {formatPrice(item.price)}
            </p>
          </div>

          <Card className="mt-6 p-5">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Vendor Info
            </h2>
            <div className="mt-3 flex items-center gap-3">
              {item.vendorImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.vendorImage}
                  alt={item.vendorName}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white">
                  <Store className="h-5 w-5" />
                </span>
              )}
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.vendorBusinessName || item.vendorName}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {item.vendorName}
                  {isPremium ? " · Premium Vendor" : " · Verified Vendor"}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Order form */}
        <div className="lg:col-span-2">
          <Card className="sticky top-24 p-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Place Your Order
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              No online payment needed. Pay the vendor on delivery.
            </p>

            {isVendor && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                Vendors cannot place customer orders.
                {isSelfOrder && " You are viewing your own menu item."}
              </div>
            )}
            {isAdmin && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                Admin accounts cannot place customer orders.
              </div>
            )}
            {user.role === "customer" && isSelfOrder && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                You cannot order your own pizza.
              </div>
            )}

            <form onSubmit={handleOrder} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="deliveryDate"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  <Calendar className="h-4 w-4 text-red-500" /> Delivery Date
                </label>
                <Input
                  id="deliveryDate"
                  type="date"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  disabled={!canOrder}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="deliveryAddress"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  <MapPin className="h-4 w-4 text-red-500" /> Delivery Address
                </label>
                <Textarea
                  id="deliveryAddress"
                  placeholder="House / street / city"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  disabled={!canOrder}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="orderMessage"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  <MessageSquare className="h-4 w-4 text-red-500" /> Additional Message
                </label>
                <Textarea
                  id="orderMessage"
                  placeholder="Any special instructions? (optional)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={!canOrder}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={submitting}
                disabled={!canOrder}
              >
                Place Order
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
