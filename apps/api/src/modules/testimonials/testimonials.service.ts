import { prisma } from "@portfolio/database";
import { assertRecordOwnership } from "../../utils/tenant-scope";

export class TestimonialService {
  static async getAll(userId?: string) {
    return prisma.testimonial.findMany({
      where: userId ? { userId } : undefined,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }]
    });
  }

  static async getById(id: string) {
    return prisma.testimonial.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    return prisma.testimonial.create({ data: { ...data, userId } });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.testimonial.update({ where: { id }, data });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    assertRecordOwnership(existing, userId);
    return prisma.testimonial.delete({ where: { id } });
  }
}
