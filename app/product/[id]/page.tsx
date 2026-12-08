import { redirect } from "next/navigation";

export default async function ProductSlugRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/book?id=${encodeURIComponent(id)}`);
}
