"use client";

import { useState, useTransition } from "react";

import { Loader2Icon, SendIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export const EmailSignUp = () => {
  const router = useRouter();
  const [emailPending, startEmailTransition] = useTransition();
  const [email, setEmail] = useState("");

  const signWithEmail = () => {
    startEmailTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Verification Email sent");
            router.push(`/verify-request?email=${email}`);
          },
          onError: () => {
            toast.error("Error sending email");
          },
        },
      });
    });
  };

  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          type="email"
          placeholder="m@example.com"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required={true}
        />
      </div>
      <Button onClick={signWithEmail} disabled={emailPending}>
        {emailPending ? (
          <>
            <Loader2Icon className="size-4 animate-spin" />
            <span>Loading...</span>
          </>
        ) : (
          <>
            <SendIcon className="size-4" />
            <span>Continue with email</span>
          </>
        )}
      </Button>
    </div>
  );
};
