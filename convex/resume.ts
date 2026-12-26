import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { askerId, canEdit, editableResume, findResume, isOwner, sectionsOf } from "./access";

const basicDetails = v.object({
  fullName: v.string(),
  contactEmail: v.string(),
  phone: v.string(),
  address: v.string(),
});

const size = v.optional(v.number());

const theme = v.object({
  templateName: v.optional(v.string()),
  fontFamily: v.optional(v.string()),
  fontSizes: v.optional(
    v.object({
      h1: size,
      h2: size,
      h3: size,
      h4: size,
      h5: size,
      h6: size,
      p: size,
      a: size,
      li: size,
    })
  ),
  textTransform: v.optional(v.string()),
  lineHeight: v.optional(v.number()),
  primaryColor: v.optional(v.string()),
  secondaryColor: v.optional(v.string()),
  margin: v.optional(v.number()),
});

export const createResume = mutation({
  args: { title: v.string(), basicDetails },
  handler: async (ctx, { title, basicDetails }) => {
    const userId = await askerId(ctx);
    if (!userId) throw new Error("Please sign in first");

    const now = Date.now();
    return ctx.db.insert("resumes", {
      title,
      basicDetails,
      createdBy: userId,
      collaboratorIds: [],
      isPublished: false,
      sections: [],
      theme: {
        templateName: "default",
        fontFamily: "Arial",
        fontSizes: { p: 13 },
        primaryColor: "#0F1115",
        lineHeight: 1.5,
      },
      metadata: { version: "2.0", layout: "single-column" },
      createdAt: now,
      updatedAt: now,
    });
  },
});

/** The asker's own resumes, the last one they worked on first. */
export const getMyResumes = query({
  args: {},
  handler: async (ctx) => {
    const userId = await askerId(ctx);
    if (!userId) return [];

    const resumes = await ctx.db
      .query("resumes")
      .withIndex("by_owner", (q) => q.eq("createdBy", userId))
      .collect();

    return resumes.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

/** A resume to work on: for its owner and the people they invited. */
export const getResume = query({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    const userId = await askerId(ctx);
    const resume = await findResume(ctx, id);
    if (!resume || !canEdit(resume, userId)) return null;

    return { ...resume, mine: isOwner(resume, userId), sections: await sectionsOf(ctx, resume) };
  },
});

/** A resume to read: for everybody, once its owner has published it. */
export const getPublishedResume = query({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    const resume = await findResume(ctx, id);
    if (!resume?.isPublished) return null;

    const { title, basicDetails, theme, metadata } = resume;
    return { title, basicDetails, theme, metadata, sections: await sectionsOf(ctx, resume) };
  },
});

export const updateResume = mutation({
  args: {
    id: v.string(),
    title: v.optional(v.string()),
    basicDetails: v.optional(basicDetails),
    theme: v.optional(theme),
    layout: v.optional(v.string()),
  },
  handler: async (ctx, { id, title, basicDetails, theme, layout }) => {
    const resume = await editableResume(ctx, id);

    await ctx.db.patch(resume._id, {
      title: title ?? resume.title,
      basicDetails: basicDetails ?? resume.basicDetails,
      theme: { ...resume.theme, ...theme },
      metadata: layout ? { ...resume.metadata, layout } : resume.metadata,
      updatedAt: Date.now(),
    });
  },
});

/** Who may read and who may edit is the owner's decision alone. */
export const shareResume = mutation({
  args: {
    id: v.string(),
    isPublished: v.optional(v.boolean()),
    collaboratorIds: v.optional(v.array(v.string())),
  },
  handler: async (ctx, { id, ...sharing }) => {
    const resume = await findResume(ctx, id);
    if (!resume || !isOwner(resume, await askerId(ctx))) throw new Error("Not your resume");

    await ctx.db.patch(resume._id, sharing);
  },
});

export const deleteResume = mutation({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    const resume = await findResume(ctx, id);
    if (!resume || !isOwner(resume, await askerId(ctx))) throw new Error("Not your resume");

    for (const section of await sectionsOf(ctx, resume)) await ctx.db.delete(section._id);
    await ctx.db.delete(resume._id);
  },
});
