"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center bg-slate-50">
      <h2 className="text-2xl sm:text-3xl font-bold text-red-600">Something went wrong!</h2>
      <p className="text-sm text-slate-600 max-w-md">{error.message || "An unexpected error occurred."}</p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
        <Button onClick={() => reset()}>Try again</Button>
        <Link href="/">
          <Button variant="secondary">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
