import { redirect } from "next/navigation";

export default async function SearchRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; cat?: string }>;
}) {
  const params = await searchParams;
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category) qs.set("category", params.category);
  else if (params.cat) qs.set("category", params.cat);
  const query = qs.toString();
  redirect(query ? `/catalogue?${query}` : "/catalogue");
}
