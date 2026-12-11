import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const COST = 2 ** 17;
const BLOCK_SIZE = 8;
const PARALLELISM = 1;
const KEY_LENGTH = 64;
const MAX_MEMORY = 256 * 1024 * 1024;
const MAX_ACCEPTED_COST = 2 ** 20;

function derive(
  password: string,
  salt: Buffer,
  keyLength: number,
  cost: number,
  blockSize: number,
  parallelism: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password.normalize("NFKC"),
      salt,
      keyLength,
      { N: cost, r: blockSize, p: parallelism, maxmem: MAX_MEMORY },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH, COST, BLOCK_SIZE, PARALLELISM);
  return [
    "scrypt",
    COST,
    BLOCK_SIZE,
    PARALLELISM,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, saltPart, keyPart] = stored.split("$");
  if (scheme !== "scrypt" || !saltPart || !keyPart) return false;

  const cost = Number(n);
  const blockSize = Number(r);
  const parallelism = Number(p);
  const valid =
    Number.isInteger(cost) &&
    cost >= 2 ** 14 &&
    cost <= MAX_ACCEPTED_COST &&
    Number.isInteger(blockSize) &&
    blockSize > 0 &&
    blockSize <= 16 &&
    Number.isInteger(parallelism) &&
    parallelism > 0 &&
    parallelism <= 4;
  if (!valid) return false;

  const expected = Buffer.from(keyPart, "base64url");
  const actual = await derive(
    password,
    Buffer.from(saltPart, "base64url"),
    expected.length,
    cost,
    blockSize,
    parallelism,
  );
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

let dummyHash: Promise<string> | undefined;

export async function verifyAgainstDummy(password: string): Promise<void> {
  dummyHash ??= hashPassword("dummy-password-for-timing");
  await verifyPassword(password, await dummyHash);
}
