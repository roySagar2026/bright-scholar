import { parseArgs } from "node:util";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, getPool } from "../src/db";
import { users } from "../src/db/schema";
import { hashPassword } from "../src/lib/auth/password";
import { newUserSchema } from "../src/lib/validation/auth";

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: "string" },
      name: { type: "string" },
      password: { type: "string" },
      role: { type: "string", default: "admin" },
    },
  });

  const parsed = newUserSchema.safeParse(values);
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error));
    console.error(
      '\nUsage: pnpm admin:create --email you@example.com --name "Your Name" --password "at-least-12-chars" [--role admin|editor]',
    );
    process.exitCode = 1;
    return;
  }

  const { email, name, password, role } = parsed.data;
  const passwordHash = await hashPassword(password);
  const db = getDb();

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing) {
    await db
      .update(users)
      .set({ name, role, passwordHash, isActive: true })
      .where(eq(users.id, existing.id));
    console.log(`Updated ${role} account: ${email}`);
  } else {
    await db.insert(users).values({ email, name, role, passwordHash });
    console.log(`Created ${role} account: ${email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => getPool().end());
