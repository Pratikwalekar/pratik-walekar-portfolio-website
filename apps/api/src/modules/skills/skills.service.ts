import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class SkillService {
  static async getAll(userId?: string) {
    return prisma.skill.findMany({
      where: userId ? { userId } : undefined,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }]
    });
  }

  static async getById(id: string) {
    return prisma.skill.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    return prisma.skill.create({ data: { ...data, userId } });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.skill.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.skill.update({ where: { id }, data });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.skill.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.skill.delete({ where: { id } });
  }
}
