import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { homeOf } from "@/components/shell/pages";

const Home = async () => {
  const session = await auth();
  redirect(session?.user ? homeOf(session.user.role) : "/auth/login");
};

export default Home;
