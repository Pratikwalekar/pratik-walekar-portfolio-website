import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <div className="text-center">
      <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
        Account Recovery
      </span>
      <h2 className="mt-3 text-2xl font-bold text-slate-900">Reset Password</h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        Super Admin credentials are managed via your environment configuration (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">.env</code>).
      </p>
      <div className="mt-6">
        <Link href="/login">
          <Button variant="secondary" size="md" className="w-full">
            ← Back to Sign In
          </Button>
        </Link>
      </div>
    </div>
  );
}
