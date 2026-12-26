"use client";

import { Button } from "@/components/ui/button";

const ResumeError = ({ reset }: { reset: () => void }) => (
  <div className="flex flex-col items-start gap-5 py-8">
    <h1 className="text-4xl font-bold tracking-[-0.035em]">Resumes can't be opened right now</h1>
    <p className="max-w-[44ch] text-lg text-soft">
      They are stored on another server, and it doesn't answer. What you wrote is safe there.
    </p>
    <Button onClick={reset}>Try again</Button>
  </div>
);

export default ResumeError;
