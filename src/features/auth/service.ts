import { Prisma } from "@prisma/client";
import { compare, hash } from "bcryptjs";

import { prisma } from "@/lib/prisma";

import { normalizeEmail } from "./schemas";

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  const email = normalizeEmail(input.email);
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });

  if (existingUser) {
    return { success: false as const, error: "该邮箱已被注册" };
  }

  try {
    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash: await hash(input.password, 12),
        role: "CUSTOMER",
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return { success: true as const, user };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false as const, error: "该邮箱已被注册" };
    }
    throw error;
  }
}

export async function authenticateUser(emailInput: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: normalizeEmail(emailInput) },
    select: { id: true, name: true, email: true, role: true, passwordHash: true },
  });

  if (!user || !(await compare(password, user.passwordHash))) {
    return null;
  }

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
