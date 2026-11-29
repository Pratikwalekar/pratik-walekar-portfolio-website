import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with default SUPER_ADMIN...");

  const existing = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN" }
  });

  if (!existing) {
    const password = process.env.SUPER_ADMIN_PASSWORD || "Admin@123456";
    const hashedPassword = await bcrypt.hash(password, 10);
    const email = process.env.SUPER_ADMIN_EMAIL || "superadmin@portfolio.com";

    const admin = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: "Super Administrator",
        role: "SUPER_ADMIN"
      }
    });

    console.log(`[Seed]: Created SUPER_ADMIN user: ${admin.email}`);
  } else {
    console.log(`[Seed]: SUPER_ADMIN user already exists.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
