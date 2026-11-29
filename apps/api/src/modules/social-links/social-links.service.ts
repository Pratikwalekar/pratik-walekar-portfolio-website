import { prisma } from "@portfolio/database";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

export class SocialLinkService {
  static async getAll(userId?: string) {
    if (!userId) {
      return prisma.socialLink.findMany({ orderBy: { order: "asc" } });
    }
    return prisma.socialLink.findMany({
      where: { profile: { userId } },
      orderBy: { order: "asc" }
    });
  }

  static async getById(id: string) {
    return prisma.socialLink.findUnique({ where: { id } });
  }

  static async create(data: any, userId: string) {
    let profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) {
      profile = await prisma.profile.create({
        data: { userId, headline: "Software Engineer", bio: "" }
      });
    }
    return prisma.socialLink.create({
      data: {
        platform: data.platform,
        url: data.url,
        order: Number(data.order ?? 0),
        profileId: profile.id
      }
    });
  }

  static async update(id: string, data: any, userId: string) {
    const existing = await prisma.socialLink.findUnique({
      where: { id },
      include: { profile: { select: { userId: true } } }
    });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, "Social link not found.");
    if (existing.profile.userId !== userId) {
      throw new ApiError(HttpStatus.FORBIDDEN, "You do not have permission to edit this link.");
    }
    return prisma.socialLink.update({ where: { id }, data });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.socialLink.findUnique({
      where: { id },
      include: { profile: { select: { userId: true } } }
    });
    if (!existing) throw new ApiError(HttpStatus.NOT_FOUND, "Social link not found.");
    if (existing.profile.userId !== userId) {
      throw new ApiError(HttpStatus.FORBIDDEN, "You do not have permission to delete this link.");
    }
    return prisma.socialLink.delete({ where: { id } });
  }
}
