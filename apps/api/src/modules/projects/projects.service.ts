import { prisma } from "@portfolio/database";
import { ProjectInput, UpdateProjectInput } from "@portfolio/validations";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class ProjectService {
  static async getAll(featuredOnly = false, userId?: string) {
    return prisma.project.findMany({
      where: {
        ...(userId && { userId }),
        ...(featuredOnly && { featured: true })
      },
      orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }]
    });
  }

  static async getBySlug(slug: string, userId?: string) {
    return prisma.project.findFirst({
      where: {
        slug,
        ...(userId && { userId })
      }
    });
  }

  static async getById(id: string, userId?: string) {
    const project = await prisma.project.findUnique({ where: { id } });
    if (userId) assertRecordOwnership(project, userId);
    return project;
  }

  static async create(data: ProjectInput, userId: string) {
    return prisma.project.create({
      data: {
        userId,
        title: data.title,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl,
        liveUrl: data.liveUrl || null,
        githubUrl: data.githubUrl || null,
        techStack: data.techStack,
        featured: data.featured ?? false,
        order: data.order ?? 0
      }
    });
  }

  static async update(id: string, data: UpdateProjectInput, userId: string) {
    const existing = await prisma.project.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);

    return prisma.project.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.slug && { slug: data.slug }),
        ...(data.tagline && { tagline: data.tagline }),
        ...(data.description && { description: data.description }),
        ...(data.thumbnailUrl && { thumbnailUrl: data.thumbnailUrl }),
        ...(data.liveUrl !== undefined && { liveUrl: data.liveUrl || null }),
        ...(data.githubUrl !== undefined && { githubUrl: data.githubUrl || null }),
        ...(data.techStack && { techStack: data.techStack }),
        ...(data.featured !== undefined && { featured: data.featured }),
        ...(data.order !== undefined && { order: data.order })
      }
    });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.project.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.project.delete({ where: { id } });
  }
}
