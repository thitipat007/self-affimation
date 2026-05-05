import { prisma } from "@/lib/prisma";

const MOCK_USER_ID = "mock-user-001";
const MOCK_USER_EMAIL = "mock@self-affirmation.local";
const MOCK_USER_PASSWORD_HASH = "phase-1-stub";

let ensuredUser: Promise<void> | null = null;

async function ensureMockUser(): Promise<void> {
  await prisma.user.upsert({
    where: { id: MOCK_USER_ID },
    update: {},
    create: {
      id: MOCK_USER_ID,
      email: MOCK_USER_EMAIL,
      passwordHash: MOCK_USER_PASSWORD_HASH,
    },
  });
}

export async function getCurrentUserId(): Promise<string> {
  if (!ensuredUser) {
    ensuredUser = ensureMockUser().catch((err) => {
      ensuredUser = null;
      throw err;
    });
  }
  await ensuredUser;
  return MOCK_USER_ID;
}
