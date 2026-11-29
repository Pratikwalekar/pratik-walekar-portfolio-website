import { prisma } from "@portfolio/database";

export class SkillService {
  static async getAll() {
    return prisma.skill.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.skill.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.skill.create({ data });
  }

  static async update(id: string, data: any) {
    return prisma.skill.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.skill.delete({ where: { id } });
  }
}
