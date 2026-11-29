import { prisma } from "@portfolio/database";

export class EducationService {
  static async getAll() {
    return prisma.education.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.education.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.education.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null
      }
    });
  }

  static async update(id: string, data: any) {
    return prisma.education.update({
      where: { id },
      data: {
        ...data,
        ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null })
      }
    });
  }

  static async delete(id: string) {
    return prisma.education.delete({ where: { id } });
  }
}
