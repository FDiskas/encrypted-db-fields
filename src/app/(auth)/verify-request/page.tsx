"use client";

import { useState, useTransition } from "react";

import { Loader2Icon } from "lucide-react";
import type { Metadata } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";

interface Props extends PageProps<"/verify-request"> {
  // TODO: remove/add
  foo: string;
}

const VerifyRequestPage = (props: Props) => {
  const [otp, setOtp] = useState("");
  const [emailPending, startTransition] = useTransition();
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") as string;
  const otpLengthLimit = 6;
  const isOtpCompleted = otp.length === otpLengthLimit;

  const verifyOpt = () => {
    startTransition(async () => {
      await authClient.signIn.emailOtp({
        email,
        otp,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Email verified");
            router.push("/");
          },
          onError: () => {
            toast.error("Verification failed");
          },
        },
      });
    });
  };

  return (
    <Card className="w-full mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Please check your email</CardTitle>
        <CardDescription>
          We have sent a verification email code to your email
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-2">
          <InputOTP maxLength={6} onChange={setOtp}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to your email
          </p>
        </div>
      </CardContent>
      <CardFooter className="grid">
        <Button onClick={verifyOpt} disabled={emailPending || !isOtpCompleted}>
          {emailPending ? (
            <>
              <Loader2Icon className="size-4 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            "Verify Account"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default VerifyRequestPage;
