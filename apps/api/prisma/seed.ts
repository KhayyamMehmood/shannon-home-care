
import 'reflect-metadata';
import '../src/env';

import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { prismaRuntimeUrl } from '../src/prisma-runtime-url';

const db = new PrismaClient({
  datasources: { db: { url: process.env.DIRECT_URL || prismaRuntimeUrl() } },
});

async function main() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error(
      'Set a valid BOOTSTRAP_ADMIN_EMAIL and a password of at least 12 characters.'
    );
  }

  const existingAdmin = await db.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log(`Account already exists: ${email}`);
    return;
  }

  await db.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: Role.ADMIN,
    },
  });

  console.log(`Administrator account created: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
