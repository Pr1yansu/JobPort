"use client";

import { useRouter } from "next/navigation";
import { useAddCompany } from "../api/use-company";
import { CompanyForm } from "./company-form";

export function AddCompany() {
  const router = useRouter();
  const { mutate: add, isPending } = useAddCompany();

  return (
    <CompanyForm
      saving={isPending}
      onSave={(values) =>
        add(values, { onSuccess: ({ id }) => router.push(`/dashboard/company/${id}`) })
      }
      onCancel={() => router.push("/dashboard/company")}
    />
  );
}
