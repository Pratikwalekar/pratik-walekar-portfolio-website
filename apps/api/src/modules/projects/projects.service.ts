import { prisma } from "@portfolio/database";
import { ProjectInput, UpdateProjectInput } from "@portfolio/validations";

export class ProjectService {
  static async getAll(featuredOnly = false) {
    return prisma.project.findMany({
      where: featuredOnly ? { featured: true } : undefined,
      orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }]
    });
  }

  static async getBySlug(slug: string) {
    return prisma.project.findUnique({ where: { slug } });
  }

  static async getById(id: string) {
    return prisma.project.findUnique({ where: { id } });
  }

  static async create(data: ProjectInput) {
    return prisma.project.create({
      data: {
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

  static async update(id: string, data: UpdateProjectInput) {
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

  static async delete(id: string) {
    return prisma.project.delete({ where: { id } });
  }
}
