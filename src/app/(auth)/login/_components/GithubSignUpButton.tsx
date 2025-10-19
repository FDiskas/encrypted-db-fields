"use client";

import { useTransition } from "react";

import { GithubIcon, LoaderIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export const GithubSignUp = () => {
  const [githubPending, startGithubTransition] = useTransition();

  const signInWithGithub = async () => {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        // biome-ignore lint/style/useNamingConvention: internal sdk
        callbackURL: "/",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Signed in with Github, you will be redirected....");
          },
          onError: (error) => {
            toast.error(error.error.message);
          },
        },
      });
    });
  };
  return (
    <Button onClick={signInWithGithub} disabled={githubPending}>
      {githubPending ? (
        <>
          <LoaderIcon className="size-4 animate-spin" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          <GithubIcon className="size-4" />
          Sign in
        </>
      )}
    </Button>
  );
};
