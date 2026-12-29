import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-red-500" />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Loading something delicious...
      </p>
    </div>
  );
}
