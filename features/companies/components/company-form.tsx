"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LogoUpload } from "@/components/logo-upload";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { companySchema } from "@/schema/job-schema";
import { Company, CompanyValues } from "../api/use-company";

type CompanyFormProps = {
  company?: Company;
  saving: boolean;
  onSave: (values: CompanyValues) => void;
  onCancel: () => void;
};

export function CompanyForm({ company, saving, onSave, onCancel }: CompanyFormProps) {
  const form = useForm<CompanyValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name ?? "",
      description: company?.description ?? "",
      website: company?.website ?? "",
      email: company?.email ?? "",
      phone: company?.phone ?? "",
      address: company?.address ?? "",
      logoUrl: company?.logoUrl ?? "",
    },
  });
  const { control } = form;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSave)}
        className="flex max-w-3xl flex-col gap-6 rounded-[22px] bg-card p-6 md:p-10"
      >
        <LogoUpload
          name={form.watch("name")}
          logoUrl={form.watch("logoUrl")}
          onChange={(url) => form.setValue("logoUrl", url)}
        />
        <TextField control={control} name="name" label="Name" autoComplete="organization" />
        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>What you do</FormLabel>
              <FormControl>
                <Textarea {...field} value={field.value ?? ""} rows={4} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid gap-6 md:grid-cols-2">
          <TextField
            control={control}
            name="address"
            label="Address"
            placeholder="Park Street, Kolkata"
          />
          <TextField
            control={control}
            name="website"
            label="Website"
            type="url"
            placeholder="https://example.com"
          />
          <TextField control={control} name="email" label="Email" type="email" />
          <TextField control={control} name="phone" label="Phone" type="tel" />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="lg" disabled={saving}>
            {company ? "Save" : "Add company"}
          </Button>
          <Button type="button" size="lg" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
