import { prisma } from "@portfolio/database";

export class ContactMessageService {
  static async getAll() {
    return prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.contactMessage.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.contactMessage.create({ data });
  }

  static async update(id: string, data: any) {
    return prisma.contactMessage.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.contactMessage.delete({ where: { id } });
  }
}
