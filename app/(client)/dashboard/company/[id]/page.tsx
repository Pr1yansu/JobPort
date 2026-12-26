import { Metadata } from "next";
import { CompanyPage } from "@/features/companies/components/company-page";

export const metadata: Metadata = { title: "Company" };

const Company = ({ params }: { params: { id: string } }) => <CompanyPage id={params.id} />;

export default Company;
