import { prisma } from "@portfolio/database";

export class CertificationService {
  static async getAll() {
    return prisma.certification.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.certification.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.certification.create({
      data: {
        ...data,
        issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null
      }
    });
  }

  static async update(id: string, data: any) {
    return prisma.certification.update({
      where: { id },
      data: {
        ...data,
        ...(data.issueDate !== undefined && { issueDate: new Date(data.issueDate) }),
        ...(data.expiryDate !== undefined && { expiryDate: data.expiryDate ? new Date(data.expiryDate) : null })
      }
    });
  }

  static async delete(id: string) {
    return prisma.certification.delete({ where: { id } });
  }
}
