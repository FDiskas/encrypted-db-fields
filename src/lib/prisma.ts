// /lib/prisma.ts
import crypto from "node:crypto";

import { Prisma, PrismaClient } from "@/generated/prisma";
import { env } from "@/lib/env"; // Assuming this handles env loading

import { ENCRYPTED_FIELDS } from "./encryption-config";

// Assuming /lib/encryption-config.ts exists and is type-safe

// --- 1. ENCRYPTION SETUP ---

const algorithm = "aes-256-cbc";
const secretKey = env.ENCRYPTION_KEY;

if (!secretKey || secretKey.length !== 64) {
  if (env.NODE_ENV !== "production") {
    console.warn(
      "⚠️ WARNING: ENCRYPTION_KEY is missing or invalid. Encryption is active but will likely fail.",
    );
  } else {
    throw new Error(
      "ENCRYPTION_KEY environment variable is not set or is not a 64-character hex string (32 bytes).",
    );
  }
}

const key = Buffer.from(secretKey, "hex");

// 🔑 Deterministic IV: Used for fields that must be queried/unique (e.g., email).
// This IV is fixed, ensuring the same input always yields the same encrypted output.
const deterministicIv = crypto
  .createHash("sha256")
  .update(key)
  .digest()
  .slice(0, 16);

// --- Encryption Helpers ---

/** 🔐 Non-Deterministic Encryption (HIGH SECURITY): Uses a unique random IV. Used for storage. */
const encrypt = (text: string): string => {
  const iv = crypto.randomBytes(16); // Unique random IV
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  // Prepend the IV to the ciphertext: iv:ciphertext
  return `${iv.toString("hex")}:${encrypted}`;
};

/** 🔓 Non-Deterministic Decryption. */
const decrypt = (text: string | null | undefined): string | null => {
  if (!text) {
    return null;
  }
  try {
    const parts = text.split(":");
    if (parts.length !== 2) {
      return text;
    }

    const [ivHex, encryptedText] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    return text;
  }
};

/** 🔑 Deterministic Encryption (LOW SECURITY, HIGH FUNCTIONALITY): Uses a fixed IV. Used for lookups. */
const encryptDeterministic = (text: string): string => {
  const cipher = crypto.createCipheriv(algorithm, key, deterministicIv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted; // No IV prepended
};

// --- UNIVERSAL HELPER FUNCTIONS ---

/** Encrypts the relevant fields on a single data object using the secure NON-DETERMINISTIC method. */
function encryptPayload(model: Prisma.ModelName, payload: any): void {
  const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
  if (!config || !payload) {
    return;
  }

  for (const field of config.fields) {
    if (payload[field] && typeof payload[field] === "string") {
      // Use the secure, non-deterministic encryption for storage
      payload[field] = encrypt(payload[field]);
    }
  }
}

/** Decrypts the relevant fields on the result object(s). */
function decryptResult<T>(model: Prisma.ModelName, result: T): T {
  const config = ENCRYPTED_FIELDS.find((c) => c.model === model);
  if (!config || !result) {
    return result;
  }

  const decryptFields = (item: any) => {
    if (item && typeof item === "object") {
      for (const field of config.fields) {
        if (item[field] && typeof item[field] === "string") {
          item[field] = decrypt(item[field]);
        }
      }
    }
  };

  if (Array.isArray(result)) {
    result.forEach(decryptFields);
  } else {
    decryptFields(result);
  }

  return result;
}

// --- 2. PRISMA CLIENT EXTENSION ---

const encryptionExtension = Prisma.defineExtension({
  name: "PureSecurityEncryptionExtension",
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const isRead = operation.startsWith("find");

        // A. ENCRYPT WRITE PAYLOADS (Non-deterministic for maximum security)
        if (["create", "update", "upsert"].includes(operation) && args.data) {
          encryptPayload(model, args.data);
        }
        if (operation === "upsert") {
          encryptPayload(model, args.create);
          encryptPayload(model, args.update);
        }
        if (operation === "createMany" && Array.isArray(args.data)) {
          args.data.forEach((dataItem: any) => encryptPayload(model, dataItem));
        }

        // 🛑 CRITICAL CHANGE: DO NOT process the args.where clause
        // Any attempt to query by the encrypted field will fail, but the
        // extension will no longer try to use deterministic encryption.

        // Execute the query
        const result = await query(args);

        // B. DECRYPT READ RESULTS
        if (isRead) {
          return decryptResult(model, result);
        }

        return result;
      },
    },
  },
});

// --- 3. FINAL EXPORT (Singleton with Extension) ---

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const baseClient = globalForPrisma.prisma || new PrismaClient();
const extendedPrisma = baseClient.$extends(encryptionExtension);

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = baseClient;
}

export const prisma = extendedPrisma;
