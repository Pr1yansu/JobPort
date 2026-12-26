import { v } from "convex/values";
import { Doc, Id } from "./_generated/dataModel";
import { mutation, MutationCtx } from "./_generated/server";
import { editableResume, sectionsOf } from "./access";

const content = v.object({ title: v.string(), items: v.array(v.any()) });

/** The section and its resume, or an error when the asker may not change them. */
const editableSection = async (ctx: MutationCtx, id: Id<"sections">) => {
  const section = await ctx.db.get(id);
  if (!section) throw new Error("This section is gone");
  return { section, resume: await editableResume(ctx, section.resumeId) };
};

const touch = (ctx: MutationCtx, resume: Doc<"resumes">, sections = resume.sections) =>
  ctx.db.patch(resume._id, { sections, updatedAt: Date.now() });

export const addSection = mutation({
  args: { resumeId: v.string(), type: v.string(), content },
  handler: async (ctx, { resumeId, type, content }) => {
    const resume = await editableResume(ctx, resumeId);
    const last = (await sectionsOf(ctx, resume)).at(-1);
    const now = Date.now();

    const sectionId = await ctx.db.insert("sections", {
      resumeId: resume._id,
      type,
      content,
      order: last ? last.order + 1 : 0,
      isVisible: true,
      createdAt: now,
      updatedAt: now,
    });
    await touch(ctx, resume, [...resume.sections, sectionId]);

    return sectionId;
  },
});

export const updateSection = mutation({
  args: { id: v.id("sections"), content },
  handler: async (ctx, { id, content }) => {
    const { section, resume } = await editableSection(ctx, id);
    await ctx.db.patch(section._id, { content, updatedAt: Date.now() });
    await touch(ctx, resume);
  },
});

/** Swaps a section with the one above it. */
export const moveSectionUp = mutation({
  args: { id: v.id("sections") },
  handler: async (ctx, { id }) => {
    const { resume } = await editableSection(ctx, id);
    const sections = await sectionsOf(ctx, resume);
    const at = sections.findIndex((section) => section._id === id);
    if (at < 1) return;

    [sections[at - 1], sections[at]] = [sections[at], sections[at - 1]];
    for (let order = 0; order < sections.length; order++) {
      if (sections[order].order !== order) await ctx.db.patch(sections[order]._id, { order });
    }
    await touch(ctx, resume);
  },
});

export const removeSection = mutation({
  args: { id: v.id("sections") },
  handler: async (ctx, { id }) => {
    const { section, resume } = await editableSection(ctx, id);
    await ctx.db.delete(section._id);
    await touch(
      ctx,
      resume,
      resume.sections.filter((sectionId) => sectionId !== id)
    );
  },
});
