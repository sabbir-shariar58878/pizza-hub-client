"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Crown, MapPin, Pizza, Store, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge, Button, Card } from "@/components/ui";
import { formatPrice } from "@/lib/utils";

export default function MenuItemCard({ item, showStatus = false, onRemoved }) {
  const { user } = useAuth();
  const router = useRouter();
  const isPremium = item.vendorSubscriptionPlan === "premium";
  const image = item.images?.[0];

  const handleView = () => {
    if (!user) {
      router.push("/sign-in");
      return;
    }
    if (
      user.role === "vendor" &&
      String(item.vendorId) !== String(user._id)
    ) {
      toast.error("Vendors cannot view details or order another vendor's pizza.");
      return;
    }
    router.push(`/menu/${item._id}`);
  };

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-gradient-to-br from-orange-100 to-red-100 dark:from-zinc-800 dark:to-zinc-700">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={item.itemName}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-orange-400">
            <Pizza className="h-14 w-14" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/90 text-orange-800 backdrop-blur dark:bg-zinc-900/90 dark:text-orange-300">
            {item.category}
          </Badge>
          {isPremium && (
            <Badge variant="premium" className="gap-1">
              <Crown className="h-3 w-3" /> Premium
            </Badge>
          )}
        </div>
        {showStatus && (
          <div className="absolute right-3 top-3">
            <Badge variant={item.status}>{item.status}</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-base font-bold text-zinc-900 dark:text-zinc-50">
            {item.itemName}
          </h3>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-zinc-500 dark:text-zinc-400">
            {item.description}
          </p>
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <Store className="h-4 w-4 text-red-500" />
            <span className="truncate">
              {item.vendorBusinessName || item.vendorName || "PizzaHub Vendor"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <MapPin className="h-4 w-4 text-orange-500" />
            <span className="truncate">{item.location}</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-orange-100 pt-3 dark:border-zinc-800">
          <span className="text-xl font-extrabold text-red-600 dark:text-orange-400">
            {formatPrice(item.price)}
          </span>
          <Button size="sm" onClick={handleView}>
            View Details <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
