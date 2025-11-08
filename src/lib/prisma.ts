import crypto from "node:crypto";

import { Prisma, PrismaClient } from "@/generated/prisma";
import { env } from "@/lib/env";

import { ENCRYPTED_FIELDS } from "./encryption-config";

// === CONFIGURATION ===
const ALGORITHM = "aes-256-cbc";
const IV_LENGTH = 16;
const KEY_LENGTH_HEX = 64;

// === KEY VALIDATION ===
const secretKey = env.ENCRYPTION_KEY;

if (!secretKey || secretKey.length !== KEY_LENGTH_HEX) {
  const message = `ENCRYPTION_KEY must be a ${KEY_LENGTH_HEX}-character hex string (32 bytes)`;
  if (env.NODE_ENV === "production") {
    throw new Error(message);
  }
  console.warn(`⚠️ ${message}`);
}

const encryptionKey = Buffer.from(secretKey, "hex");

// === CORE ENCRYPTION ===
function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv);
  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);
  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
}

function decrypt(text: string | null | undefined): string | null {
  if (!text) {
    return null;
  }

  try {
    const parts = text.split(":");
    if (parts.length !== 2) {
      console.error("Invalid encrypted format");
      return null;
    }

    const [ivHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const encrypted = Buffer.from(encryptedHex, "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, encryptionKey, iv);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch (error) {
    console.error("Decryption failed:", error);
    return null;
  }
}

function generateHash(value: string): string {
  return crypto
    .createHash("sha256")
    .update(value.toLowerCase().trim())
    .digest("hex");
}

// === PAYLOAD PROCESSING ===
function processWritePayload(model: Prisma.ModelName, payload: any): void {
  const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
  if (!config || !payload) {
    return;
  }

  for (const field of config.fields) {
    const fieldValue = payload[field];

    if (fieldValue && typeof fieldValue === "string") {
      const hashField = `${String(field)}Hash`;

      // Generate hash from plaintext BEFORE encryption
      payload[hashField] = generateHash(fieldValue);

      // Encrypt the original value
      payload[field] = encrypt(fieldValue);
    }
  }
}

function decryptResult<T>(model: Prisma.ModelName, result: T): T {
  const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
  if (!config || !result) {
    return result;
  }

  const decryptItem = (item: Record<string, any>) => {
    if (!item || typeof item !== "object") {
      return;
    }

    for (const field of config.fields) {
      if (item[field] && typeof item[field] === "string") {
        item[field] = decrypt(item[field]);
      }
    }
  };

  if (Array.isArray(result)) {
    result.forEach(decryptItem);
  } else {
    decryptItem(result);
  }

  return result;
}

function transformWhereClause(model: Prisma.ModelName, where: any): void {
  const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
  if (!config || !where || typeof where !== "object") {
    return;
  }

  // Recursively handle logical operators
  for (const operator of ["AND", "OR", "NOT"]) {
    if (where[operator]) {
      const conditions = Array.isArray(where[operator])
        ? where[operator]
        : [where[operator]];
      conditions.forEach((condition: any) => {
        transformWhereClause(model, condition);
      });
    }
  }

  // Transform encrypted field queries to hash field queries
  for (const field of config.fields) {
    const fieldStr = String(field);
    const fieldValue = where[fieldStr];

    if (fieldValue === undefined) {
      continue;
    }

    const hashField = `${fieldStr}Hash`;

    if (typeof fieldValue === "string") {
      // Direct equality: { email: "user@example.com" }
      where[hashField] = generateHash(fieldValue);
      delete where[fieldStr];
    } else if (fieldValue && typeof fieldValue === "object") {
      // Handle query operators
      where[hashField] = {};

      if ("equals" in fieldValue && typeof fieldValue.equals === "string") {
        where[hashField].equals = generateHash(fieldValue.equals);
      }
      if ("in" in fieldValue && Array.isArray(fieldValue.in)) {
        where[hashField].in = fieldValue.in.map((v: string) => generateHash(v));
      }
      if ("notIn" in fieldValue && Array.isArray(fieldValue.notIn)) {
        where[hashField].notIn = fieldValue.notIn.map((v: string) =>
          generateHash(v),
        );
      }

      delete where[fieldStr];
    }
  }
}

// === PRISMA EXTENSION ===
const encryptionExtension = Prisma.defineExtension({
  name: "EncryptionExtension",
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
        if (!config) {
          return query(args);
        }

        const isReadOperation =
          operation.startsWith("find") || operation === "count";

        // Process write operations
        if (!isReadOperation) {
          if (
            ["create", "update"].includes(operation) &&
            "data" in args &&
            args.data
          ) {
            processWritePayload(model, args.data);
          }

          if (operation === "upsert") {
            if (args.create) {
              processWritePayload(model, args.create);
            }
            if (args.update) {
              processWritePayload(model, args.update);
            }
          }

          if (operation === "createMany" && Array.isArray(args.data)) {
            args.data.forEach((item) => {
              processWritePayload(model, item);
            });
          }

          if (operation === "updateMany" && args.data) {
            processWritePayload(model, args.data);
          }
        }

        // Transform WHERE clauses for query operations
        if ("where" in args && args.where) {
          transformWhereClause(model, args.where);
        }

        // Execute query
        const result = await query(args);

        // Decrypt results from read operations
        return isReadOperation ? decryptResult(model, result) : result;
      },
    },
  },
});

// === SINGLETON CLIENT ===
const globalForPrisma = global as unknown as { prisma: PrismaClient };
const baseClient = globalForPrisma.prisma || new PrismaClient();

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = baseClient;
}

export const prisma = baseClient.$extends(encryptionExtension);

// === UTILITIES (Optional Export) ===
export const encryptionUtils = {
  encrypt,
  decrypt,
  generateHash,
};
