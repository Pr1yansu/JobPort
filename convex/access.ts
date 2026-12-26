import { Doc } from "./_generated/dataModel";
import { MutationCtx, QueryCtx } from "./_generated/server";

type Ctx = QueryCtx | MutationCtx;

/** The id of whoever is asking, taken from their token. Never from an argument. */
export const askerId = async ({ auth }: Ctx) => (await auth.getUserIdentity())?.subject;

export const isOwner = (resume: Doc<"resumes">, userId?: string) =>
  !!userId && resume.createdBy === userId;

export const canEdit = (resume: Doc<"resumes">, userId?: string) =>
  isOwner(resume, userId) || (!!userId && !!resume.collaboratorIds?.includes(userId));

/** The resume behind an id from a web address, if there is one. */
export const findResume = async ({ db }: Ctx, id: string) => {
  const resumeId = db.normalizeId("resumes", id);
  return resumeId && (await db.get(resumeId));
};

/** The resume, or an error when the asker may not change it. */
export const editableResume = async (ctx: Ctx, id: string) => {
  const resume = await findResume(ctx, id);
  if (!resume || !canEdit(resume, await askerId(ctx))) throw new Error("Not your resume");
  return resume;
};

export const sectionsOf = async ({ db }: Ctx, resume: Doc<"resumes">) => {
  const sections = await db
    .query("sections")
    .withIndex("by_resume", (q) => q.eq("resumeId", resume._id))
    .collect();
  return sections.sort((a, b) => a.order - b.order);
};
