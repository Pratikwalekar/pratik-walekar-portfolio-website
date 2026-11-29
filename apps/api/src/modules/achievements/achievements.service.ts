import { prisma } from "@portfolio/database";

export class AchievementService {
  static async getAll() {
    return prisma.achievement.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.achievement.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.achievement.create({
      data: {
        ...data,
        date: data.date ? new Date(data.date) : new Date()
      }
    });
  }

  static async update(id: string, data: any) {
    return prisma.achievement.update({
      where: { id },
      data: {
        ...data,
        ...(data.date !== undefined && { date: new Date(data.date) })
      }
    });
  }

  static async delete(id: string) {
    return prisma.achievement.delete({ where: { id } });
  }
}
