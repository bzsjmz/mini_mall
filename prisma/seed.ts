import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const catalog = [
  {
    name: "数码电子",
    slug: "electronics",
    products: [
      ["机械键盘", "mechanical-keyboard", 45900, 18, "手感清脆的紧凑型机械键盘，支持多设备连接。", "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80"],
      ["降噪耳机", "noise-cancelling-headphones", 89900, 12, "轻盈舒适的无线降噪耳机，适合通勤与专注工作。", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"],
      ["便携音箱", "portable-speaker", 32900, 25, "小巧耐用的蓝牙音箱，提供清晰有力的声音。", "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=80"],
      ["复古相机", "retro-camera", 129900, 6, "经典外观与现代成像体验兼具的轻便相机。", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80"],
    ],
  },
  {
    name: "家居生活",
    slug: "home-living",
    products: [
      ["香薰台灯", "aroma-lamp", 26900, 14, "柔和灯光搭配淡雅香气，为房间增添舒适氛围。", "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80"],
      ["陶瓷马克杯", "ceramic-mug", 7900, 40, "温润釉面的日用马克杯，简洁耐看。", "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80"],
      ["羊毛盖毯", "wool-blanket", 39900, 9, "柔软保暖的羊毛混纺盖毯，适合沙发与卧室。", "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=1200&q=80"],
      ["极简花瓶", "minimal-vase", 15900, 20, "线条简约的哑光花瓶，适合日常桌面陈设。", "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80"],
    ],
  },
  {
    name: "运动户外",
    slug: "sports-outdoors",
    products: [
      ["城市双肩包", "city-backpack", 35900, 16, "兼顾通勤与短途出行的轻量防泼水双肩包。", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80"],
      ["不锈钢水杯", "steel-bottle", 12900, 32, "双层保温设计，适合运动和日常携带。", "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80"],
      ["瑜伽垫", "yoga-mat", 18900, 22, "防滑耐磨的加厚瑜伽垫，提供稳定支撑。", "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=1200&q=80"],
      ["轻量跑鞋", "light-running-shoes", 59900, 11, "透气鞋面与柔软缓震结合，适合日常慢跑。", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80"],
    ],
  },
] as const;

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: "Mini Mall 管理员",
        passwordHash: await hash(adminPassword, 12),
        role: "ADMIN",
      },
      create: {
        name: "Mini Mall 管理员",
        email: adminEmail,
        passwordHash: await hash(adminPassword, 12),
        role: "ADMIN",
      },
    });
  }

  for (const category of catalog) {
    const savedCategory = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, isActive: true },
      create: { name: category.name, slug: category.slug },
    });

    for (const [name, slug, price, stock, description, imageUrl] of category.products) {
      await prisma.product.upsert({
        where: { slug },
        update: {
          name,
          price,
          stock,
          description,
          imageUrl,
          categoryId: savedCategory.id,
          isPublished: true,
        },
        create: {
          name,
          slug,
          price,
          stock,
          description,
          imageUrl,
          categoryId: savedCategory.id,
          isPublished: true,
        },
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
