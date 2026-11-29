import { prisma } from "@portfolio/database";

export class TestimonialService {
  static async getAll() {
    return prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  }

  static async getById(id: string) {
    return prisma.testimonial.findUnique({ where: { id } });
  }

  static async create(data: any) {
    return prisma.testimonial.create({ data });
  }

  static async update(id: string, data: any) {
    return prisma.testimonial.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.testimonial.delete({ where: { id } });
  }
}
