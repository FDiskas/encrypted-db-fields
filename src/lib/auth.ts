import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";

import VerifyEmail from "../../emails/verify-email";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_CLIENT_SECRET,
    },
  },

  trustedOrigins: ["http://192.168.1.155:3000", "http://localhost:3000"],

  plugins: [
    emailOTP({
      // biome-ignore lint/style/useNamingConvention: SDK
      sendVerificationOTP: async ({ email, otp, type }) => {
        const { data, error } = await resend.emails.send({
          from: "Tutorial <onboarding@resend.dev>",
          to: [email],
          subject: "Tutorial - Verify email",
          react: VerifyEmail({
            siteName: env.NEXT_PUBLIC_SITE_NAME,
            validationCode: otp,
          }),
        });

        if (type === "sign-in") {
          // Send the OTP for sign in
        } else if (type === "email-verification") {
          // Send the OTP for email verification
        } else {
          // Send the OTP for password reset
        }
      },
    }),
  ],
});
