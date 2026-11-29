import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class EducationService {
  static async getAll(userId?: string) {
    return prisma.education.findMany({
      where: userId ? { userId } : undefined,
      orderBy: [{ order: "asc" }, { startDate: "desc" }]
    });
  }

  static async getById(id: string) {
    return prisma.education.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    return prisma.education.create({
      data: {
        ...data,
        userId,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null
      }
    });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.education.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.education.update({
      where: { id },
      data: {
        ...data,
        ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null })
      }
    });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.education.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.education.delete({ where: { id } });
  }
}
