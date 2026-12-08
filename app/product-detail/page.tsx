import { redirect } from "next/navigation";

export default async function ProductDetailRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  redirect(id ? `/book?id=${encodeURIComponent(id)}` : "/catalogue");
}
