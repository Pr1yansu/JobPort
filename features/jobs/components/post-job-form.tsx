"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ChoiceField } from "@/components/choice-field";
import RichTextEditor from "@/components/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TextField } from "@/components/ui/text-field";
import { useCompanies } from "@/features/companies/api/use-company";
import { jobSchema } from "@/schema/job-schema";
import { useAddJob } from "../api/use-job";
import { useAddSkill, useJobOptions } from "../api/use-job-options";
import { JobPreview } from "./job-preview";

const SkillSelect = dynamic(() => import("@/components/skill-select"), {
  ssr: false,
  loading: () => <Skeleton className="h-[50px]" />,
});

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "NGN"];

type JobValues = z.input<typeof jobSchema>;

export function PostJobForm() {
  const router = useRouter();
  const { data: directory, isPending: loadingCompanies } = useCompanies();
  const { data: options, isPending: loadingOptions } = useJobOptions();
  const { mutate: addSkill, isPending: addingSkill } = useAddSkill();
  const { mutate: post, isPending: posting } = useAddJob();

  const form = useForm<JobValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      description: "",
      salary: 0,
      currencyType: "INR",
      companyId: "",
      jobTypeId: "",
      jobLocationId: "",
      experienceLevelId: "",
      skillIds: "",
      deadline: "",
    },
  });
  const { control } = form;

  if (loadingCompanies || loadingOptions || !options) {
    return <Skeleton className="h-[640px] rounded-[22px]" />;
  }

  const companies = directory?.companies.filter((company) => company.canEdit) ?? [];

  if (!companies.length) {
    return (
      <div className="flex flex-col items-start gap-5">
        <p className="max-w-[44ch] text-lg text-soft">
          Every job belongs to a company. Add yours first, it takes a minute.
        </p>
        <Button asChild size="lg">
          <Link href="/dashboard/company/new">Add a company</Link>
        </Button>
      </div>
    );
  }

  const values = form.watch();
  const skillIds = values.skillIds.split(",").filter(Boolean);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((job) =>
            post(job as z.infer<typeof jobSchema>, {
              onSuccess: ({ success }) => success && router.push("/dashboard/posted-jobs"),
            })
          )}
          className="flex flex-col gap-7"
        >
          <TextField
            control={control}
            name="title"
            label="Title"
            placeholder="Backend Engineer, Java"
          />
          <ChoiceField
            control={control}
            name="companyId"
            label="Company"
            choices={companies.map(({ id, name }) => ({ id, label: name }))}
          />
          <FormField
            control={control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <p className="text-[15px] font-semibold leading-none">What the person will do</p>
                <RichTextEditor
                  label="What the person will do"
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <FormField
              control={control}
              name="salary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pay a month</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="numeric"
                      placeholder="110000"
                      value={field.value || ""}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value.replace(/\D/g, "")))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="currencyType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>
          <ChoiceField
            control={control}
            name="jobLocationId"
            label="Where"
            choices={options.places}
          />
          <ChoiceField control={control} name="jobTypeId" label="Kind" choices={options.kinds} />
          <ChoiceField
            control={control}
            name="experienceLevelId"
            label="Experience"
            choices={options.levels}
          />
          <FormField
            control={control}
            name="skillIds"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="skills">Skills</FormLabel>
                <SkillSelect
                  id="skills"
                  skills={options.skills}
                  value={skillIds}
                  adding={addingSkill}
                  onChange={(ids) => field.onChange(ids.join(","))}
                  onCreate={(label) =>
                    addSkill(label, {
                      onSuccess: ({ id }) => field.onChange([...skillIds, id].join(",")),
                    })
                  }
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <TextField
            control={control}
            name="deadline"
            label="Last day to apply"
            type="date"
            min={format(new Date(), "yyyy-MM-dd")}
            className="max-w-60"
          />
          <Button type="submit" size="xl" className="self-start" disabled={posting}>
            {posting ? "Posting" : "Post this job"}
          </Button>
        </form>
      </Form>
      <JobPreview
        className="sticky top-28 hidden lg:flex"
        title={values.title}
        company={companies.find(({ id }) => id === values.companyId)}
        description={values.description}
        skills={options.skills.filter(({ id }) => skillIds.includes(id))}
        facts={{
          salary: values.salary,
          currencyType: values.currencyType,
          place: options.places.find(({ id }) => id === values.jobLocationId)?.label,
          kind: options.kinds.find(({ id }) => id === values.jobTypeId)?.label,
          deadline: values.deadline,
        }}
      />
    </div>
  );
}
