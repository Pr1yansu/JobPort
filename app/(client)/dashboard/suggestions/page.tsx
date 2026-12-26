import { Metadata } from "next";
import { auth } from "@/auth";
import { PageTitle } from "@/components/page-title";
import { JobDeck } from "@/features/jobs/components/job-deck";
import { PremiumButton } from "@/features/payment/components/premium-button";

export const metadata: Metadata = { title: "One at a time" };

const Suggestions = async () => {
  const user = (await auth())?.user;

  if (user?.premium) return <JobDeck />;

  return (
    <div className="flex flex-col items-start gap-6">
      <PageTitle>One job at a time</PageTitle>
      <p className="max-w-[46ch] text-lg text-soft">
        Swipe right to save a job, left to skip it. The more you save, the better the next ones fit:
        jobs that share most skills with yours come first.
      </p>
      <PremiumButton size="xl" />
    </div>
  );
};

export default Suggestions;
