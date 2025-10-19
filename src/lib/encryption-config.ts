import type { Prisma } from "@/generated/prisma";

type ScalarFieldKeys<T extends Prisma.ModelName> =
  keyof (typeof Prisma)[`${T}ScalarFieldEnum`];

type EncryptionConfig<T extends Prisma.ModelName> = {
  model: T;
  fields: ScalarFieldKeys<T>[];
};

type ModelEncryptionUnion = {
  [M in Prisma.ModelName]: EncryptionConfig<M>;
}[Prisma.ModelName];

// Specify encrypted fields
export const ENCRYPTED_FIELDS: ModelEncryptionUnion[] = [
  { model: "User", fields: ["email", "name"] },
];
