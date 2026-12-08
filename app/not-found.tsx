import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h2 className="text-3xl font-black text-slate-900 mb-2">Page Not Found</h2>
      <p className="text-sm text-slate-600 mb-6">The page you are looking for does not exist or has been moved.</p>
      <Link href="/" className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition">
        Return to Bookstore Home
      </Link>
    </div>
  );
}
