import { Metadata } from "next";
import Link from "next/link";
import { fetchQuery } from "convex/nextjs";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { ResumeSheet } from "@/features/resumes/components/resume-sheet";

// Whoever has the link may read it. Search engines get no link.
export const metadata: Metadata = {
  title: "Resume",
  robots: { index: false, follow: false },
};

const PublicResume = async ({ params }: { params: { resumeId: string } }) => {
  const resume = await fetchQuery(api.resume.getPublishedResume, { id: params.resumeId });

  if (!resume) {
    return (
      <main className="mx-auto flex max-w-page flex-col items-start gap-5 px-5 py-16 md:px-10">
        <h1 className="text-4xl font-bold tracking-[-0.035em]">This resume isn't public</h1>
        <p className="max-w-[44ch] text-lg text-soft">
          Its owner has taken it back, or the link is incomplete.
        </p>
        <Button asChild>
          <Link href="/">Go to JobPort</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-white px-0 sm:bg-transparent sm:px-8 sm:py-10 print:p-0">
      <ResumeSheet resume={resume} />
    </main>
  );
};

export default PublicResume;
