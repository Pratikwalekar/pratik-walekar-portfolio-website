import { prisma } from "@portfolio/database";

export class SocialLinkService {
  static async getAll() {
    return prisma.socialLink.findMany({ orderBy: { order: "asc" } });
  }

  static async getById(id: string) {
    return prisma.socialLink.findUnique({ where: { id } });
  }

  static async create(data: any) {
    let profileId = data.profileId;
    if (!profileId) {
      let profile = await prisma.profile.findFirst();
      if (!profile) {
        const user = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN" } });
        if (user) {
          profile = await prisma.profile.create({
            data: { userId: user.id, headline: "Software Engineer", bio: "" }
          });
        }
      }
      profileId = profile?.id;
    }
    return prisma.socialLink.create({ data: { ...data, profileId } });
  }

  static async update(id: string, data: any) {
    return prisma.socialLink.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return prisma.socialLink.delete({ where: { id } });
  }
}
