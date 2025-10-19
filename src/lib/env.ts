/** biome-ignore-all lint/style/useNamingConvention: ENV variables are in uppercase */

import { env as systemEnv } from "node:process";

import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.url(),
    AUTH_GITHUB_CLIENT_ID: z.string().min(1),
    AUTH_GITHUB_CLIENT_SECRET: z.string().min(1),
    RESEND_API_KEY: z.string().min(1),
    // biome-ignore lint/style/noMagicNumbers: encryption key length
    ENCRYPTION_KEY: z.string().min(64),
    NODE_ENV: z.enum(["production", "development"]),
  },
  client: {
    NEXT_PUBLIC_SITE_NAME: z.string().min(1),
  },

  // For Next.js >= 13.4.4, you only need to destructure client variables:
  experimental__runtimeEnv: {
    NEXT_PUBLIC_SITE_NAME: systemEnv.NEXT_PUBLIC_SITE_NAME,
  },
});
