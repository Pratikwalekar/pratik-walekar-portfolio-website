import { prisma } from "@portfolio/database";

export class ExperienceService {
  static async getAll() {
    return prisma.experience.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.experience.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.experience.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null
      }
    });
  }

  static async update(id: string, data: any) {
    return prisma.experience.update({
      where: { id },
      data: {
        ...data,
        ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null })
      }
    });
  }

  static async delete(id: string) {
    return prisma.experience.delete({ where: { id } });
  }
}
