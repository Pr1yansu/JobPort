import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { TabBar } from "@/components/shell/tab-bar";
import { TopBar } from "@/components/shell/top-bar";

const ClientLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const { name, email, image, role } = session.user;
  const shownName = name || email || "Your account";

  return (
    <>
      <TopBar name={shownName} image={image} role={role ?? "USER"} />
      <main className="mx-auto max-w-page px-5 pb-28 pt-6 md:px-10 md:pb-16 md:pt-9">{children}</main>
      <TabBar role={role ?? "USER"} />
    </>
  );
};

export default ClientLayout;
