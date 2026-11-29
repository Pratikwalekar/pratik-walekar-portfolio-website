import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class AchievementService {
  static async getAll(userId?: string) {
    return prisma.achievement.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { date: "desc" }
    });
  }

  static async getById(id: string) {
    return prisma.achievement.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    return prisma.achievement.create({
      data: {
        ...data,
        userId,
        date: data.date ? new Date(data.date) : new Date()
      }
    });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.achievement.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.achievement.update({
      where: { id },
      data: {
        ...data,
        ...(data.date !== undefined && { date: new Date(data.date) })
      }
    });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.achievement.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.achievement.delete({ where: { id } });
  }
}
