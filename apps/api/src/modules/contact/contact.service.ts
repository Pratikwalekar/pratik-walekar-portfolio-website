import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class ContactMessageService {
  static async getAll(userId: string) {
    return prisma.contactMessage.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  }

  static async getById(id: string, userId: string) {
    const msg = await prisma.contactMessage.findUnique({ where: { id } });
    assertRecordOwnership(msg, userId);
    return msg;
  }

  static async create(data: any) {
    let targetUserId = data.userId;
    if (!targetUserId) {
      const superAdmin = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN" } });
      targetUserId = superAdmin?.id;
    }
    return prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        userId: targetUserId || null
      }
    });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.contactMessage.update({ where: { id }, data });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.contactMessage.delete({ where: { id } });
  }
}
