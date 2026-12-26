import { FunctionReturnType } from "convex/server";
import { api } from "@/convex/_generated/api";

/** A resume with its sections, as its owner and the people they invited see it. */
export type Resume = NonNullable<FunctionReturnType<typeof api.resume.getResume>>;
export type Section = Resume["sections"][number];

/** A resume as everybody with the link may see it. */
export type PublishedResume = NonNullable<
  FunctionReturnType<typeof api.resume.getPublishedResume>
>;
