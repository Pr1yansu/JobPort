import { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { EditCompany } from "@/features/companies/components/edit-company";

export const metadata: Metadata = { title: "Edit company" };

const Edit = ({ params }: { params: { id: string } }) => (
  <div className="flex flex-col gap-8">
    <PageTitle>Edit company</PageTitle>
    <EditCompany id={params.id} />
  </div>
);

export default Edit;
