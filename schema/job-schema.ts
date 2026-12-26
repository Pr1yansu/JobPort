import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().trim().min(2, { message: "Please enter a title" }),
  description: z.string().min(20, { message: "Please say a little more" }),
  salary: z.number().min(1, { message: "Please enter the pay" }),
  currencyType: z.enum(["USD", "EUR", "GBP", "NGN", "INR"]).default("INR"),
  experienceLevelId: z.string().min(1, { message: "Please pick one" }),
  jobTypeId: z.string().min(1, { message: "Please pick one" }),
  companyId: z.string().min(1, { message: "Please pick one" }),
  jobLocationId: z.string().min(1, { message: "Please pick one" }),
  /** Ids with commas in between. */
  skillIds: z.string().min(1, { message: "Please name at least one skill" }),
  /** The last day to apply, "2026-12-31". */
  deadline: z.string().date("Please pick the last day to apply"),
});

/** A field that may stay empty. A form sends "" for it. */
const optional = (field: z.ZodString) => z.union([z.literal(""), field]).nullish();

export const companySchema = z.object({
  name: z.string().trim().min(2, { message: "Please enter the name" }),
  description: optional(z.string()),
  website: optional(z.string().url({ message: "Start with https://" })),
  email: optional(z.string().email({ message: "Invalid email address" })),
  phone: optional(z.string().regex(/^\+?[\d\s()-]{6,20}$/, { message: "Invalid phone number" })),
  address: optional(z.string()),
  logoUrl: optional(z.string().url()),
});

export const skillSchema = z.object({
  value: z
    .string()
    .min(2, {})
    .transform((v) => v.toLowerCase()),
  label: z.string().min(2, {}),
});
