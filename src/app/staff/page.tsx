import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import Providers from "@/components/Providers";
import StaffApp from "./StaffApp";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect("/staff/login");
  }
  return (
    <Providers>
      <StaffApp session={session} />
    </Providers>
  );
}
