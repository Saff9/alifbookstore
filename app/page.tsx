import HomeClient from "@/components/HomeClient";
import { getActiveStorefrontBooks } from "@/lib/server/storefront-data";

export const revalidate = 60;

export default async function HomePage() {
  const books = await getActiveStorefrontBooks();
  return <HomeClient initialBooks={books} />;
}
