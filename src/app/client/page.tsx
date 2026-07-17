import { CATEGORIES } from "@/lib/categories";
import { listMenu } from "@/lib/db";
import ClientApp from "./ClientApp";
import Providers from "@/components/Providers";

export const dynamic = "force-dynamic";

export default async function ClientPage() {
  const items = listMenu();
  return (
    <Providers>
      <ClientApp initialItems={items} categories={CATEGORIES} />
    </Providers>
  );
}
