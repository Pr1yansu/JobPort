import { Metadata } from "next";
import { ResumeList } from "@/features/resumes/components/resume-list";

export const metadata: Metadata = { title: "Resumes" };

const Resumes = () => <ResumeList />;

export default Resumes;
