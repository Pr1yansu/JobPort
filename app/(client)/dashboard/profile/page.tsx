import Link from "next/link";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/auth";
import { PersonMark } from "@/components/shell/person-mark";
import { Button } from "@/components/ui/button";
import { PremiumButton } from "@/features/payment/components/premium-button";
import { HireRequest } from "@/features/profile/components/hire-request";
import { SignOutButton } from "@/features/profile/components/sign-out-button";

export const metadata: Metadata = { title: "Profile" };

const WHAT_THEY_DO = {
  USER: "Looking for work",
  RECRUITER: "Hiring",
  ADMIN: "Looking after JobPort",
};

const Profile = async () => {
  const user = (await auth())?.user;
  if (!user) redirect("/auth/login");

  const name = user.name || user.email || "Your account";
  const role = user.role ?? "USER";

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-20">
      <header className="flex flex-col items-start gap-6">
        <PersonMark name={name} image={user.image} size={112} />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-balance break-words text-[42px] font-bold leading-none tracking-[-0.04em] md:text-[60px]">
            {name}
          </h1>
          <p className="break-words text-[17px] text-soft">{user.email}</p>
          <p className="text-[17px] font-semibold">{WHAT_THEY_DO[role]}</p>
        </div>
        <SignOutButton />
      </header>
      <div className="divide-y divide-line rounded-[22px] bg-card px-6 md:px-9">
        <Option
          title={user.premium ? "You are premium" : "Premium"}
          text="Open jobs one at a time, the ones that share most skills with what you saved first."
        >
          {user.premium ? (
            <Button asChild variant="outline">
              <Link href="/dashboard/suggestions">Open</Link>
            </Button>
          ) : (
            <PremiumButton />
          )}
        </Option>
        {role === "USER" && (
          <Option title="Hire with JobPort" text="Add your company, post jobs and sort who applies.">
            <HireRequest />
          </Option>
        )}
      </div>
    </div>
  );
};

type OptionProps = { title: string; text: string; children: React.ReactNode };

const Option = ({ title, text, children }: OptionProps) => (
  <section className="flex flex-col items-start gap-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
    <div className="flex flex-col gap-1">
      <h2 className="text-[21px] font-bold tracking-[-0.02em]">{title}</h2>
      <p className="max-w-[42ch] text-soft">{text}</p>
    </div>
    {children}
  </section>
);

export default Profile;
