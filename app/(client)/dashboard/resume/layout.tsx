import { ResumeStore } from "@/features/resumes/components/resume-store";

const ResumeLayout = ({ children }: { children: React.ReactNode }) => (
  <ResumeStore>{children}</ResumeStore>
);

export default ResumeLayout;
