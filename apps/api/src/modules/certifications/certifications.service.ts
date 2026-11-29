import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class CertificationService {
  static async getAll(userId?: string) {
    return prisma.certification.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { issueDate: "desc" }
    });
  }

  static async getById(id: string) {
    return prisma.certification.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    return prisma.certification.create({
      data: {
        ...data,
        userId,
        issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null
      }
    });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.certification.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.certification.update({
      where: { id },
      data: {
        ...data,
        ...(data.issueDate !== undefined && { issueDate: new Date(data.issueDate) }),
        ...(data.expiryDate !== undefined && { expiryDate: data.expiryDate ? new Date(data.expiryDate) : null })
      }
    });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.certification.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.certification.delete({ where: { id } });
  }
}
