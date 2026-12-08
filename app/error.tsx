"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h2 className="text-3xl font-black text-slate-900 mb-2">Something went wrong!</h2>
      <p className="text-sm text-slate-600 mb-6">{error.message || "An unexpected error occurred."}</p>
      <div className="flex gap-4">
        <button onClick={() => reset()} className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition">
          Try again
        </button>
        <Link href="/" className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold hover:bg-slate-50 transition">
          Go Home
        </Link>
      </div>
    </div>
  );
}
