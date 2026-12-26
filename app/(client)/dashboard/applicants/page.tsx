import { Metadata } from "next";
import { Suspense } from "react";
import { ApplicantsPage } from "@/features/applicants/components/applicants-page";

export const metadata: Metadata = { title: "Applicants" };

const Applicants = () => (
  <Suspense>
    <ApplicantsPage />
  </Suspense>
);

export default Applicants;
