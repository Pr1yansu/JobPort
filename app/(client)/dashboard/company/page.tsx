import { Metadata } from "next";
import { CompanyDirectory } from "@/features/companies/components/company-directory";

export const metadata: Metadata = { title: "Companies" };

const Companies = () => <CompanyDirectory />;

export default Companies;
