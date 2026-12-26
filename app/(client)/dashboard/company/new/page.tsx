import { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { AddCompany } from "@/features/companies/components/add-company";

export const metadata: Metadata = { title: "Add a company" };

const NewCompany = () => (
  <div className="flex flex-col gap-8">
    <PageTitle>Add a company</PageTitle>
    <AddCompany />
  </div>
);

export default NewCompany;
