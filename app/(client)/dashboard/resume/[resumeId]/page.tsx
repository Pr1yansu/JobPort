import { Metadata } from "next";
import { ResumeEditor } from "@/features/resumes/components/resume-editor";

export const metadata: Metadata = { title: "Resume" };

const EditResume = ({ params }: { params: { resumeId: string } }) => (
  <ResumeEditor id={params.resumeId} />
);

export default EditResume;
