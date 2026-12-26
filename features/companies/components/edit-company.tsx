"use client";

import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompany, useUpdateCompany } from "../api/use-company";
import { CompanyForm } from "./company-form";

export function EditCompany({ id }: { id: string }) {
  const router = useRouter();
  const { data, isPending: loading } = useCompany(id);
  const { mutate: update, isPending } = useUpdateCompany(id);
  const back = () => router.push(`/dashboard/company/${id}`);

  if (loading) return <Skeleton className="h-[520px] max-w-3xl rounded-[22px]" />;

  if (!data?.company?.canEdit) {
    return <p className="text-lg">Only the person who added this company can change it.</p>;
  }

  return (
    <CompanyForm
      company={data.company}
      saving={isPending}
      onSave={(values) => update(values, { onSuccess: back })}
      onCancel={back}
    />
  );
}
