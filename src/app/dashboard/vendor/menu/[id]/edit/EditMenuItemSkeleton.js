import { Card, Skeleton } from "@/components/ui";

export default function EditMenuItemSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Skeleton className="mb-3 h-4 w-32" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>

      <Card className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-24 w-full" />
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-24 w-24 rounded-xl" />
        <div className="flex flex-wrap gap-3">
          <Skeleton className="h-10 min-w-[240px] flex-1" />
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-32" />
        </div>
      </Card>

      <div className="flex flex-wrap justify-end gap-3">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  );
}
