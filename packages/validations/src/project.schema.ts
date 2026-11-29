import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters"),
  tagline: z.string().min(3, "Tagline required"),
  description: z.string().min(5, "Description is required"),
  thumbnailUrl: z
    .string()
    .refine((val) => val.startsWith("/uploads/") || /^https?:\/\/.+/.test(val), {
      message: "Must be a valid thumbnail image URL or uploaded file path"
    }),
  liveUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  techStack: z.array(z.string()).min(1, "At least one technology required"),
  featured: z.boolean().default(false),
  order: z.number().int().default(0)
});

export const updateProjectSchema = projectSchema.partial();

export type ProjectInput = z.infer<typeof projectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
