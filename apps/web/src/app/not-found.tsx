import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center bg-slate-50">
      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
        Error 404
      </span>
      <h1 className="text-5xl sm:text-6xl font-extrabold text-indigo-600 tracking-tight">404</h1>
      <p className="text-lg sm:text-xl font-medium text-slate-600">Page Not Found</p>
      <p className="text-sm text-slate-500 max-w-md">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link href="/" className="mt-2">
        <Button size="md">Return Home</Button>
      </Link>
    </div>
  );
}
