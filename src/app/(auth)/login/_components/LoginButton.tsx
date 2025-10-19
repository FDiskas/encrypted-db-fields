"use client";

import type { FC } from "react";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

interface Props {
  className?: string;
}
export const LoginButton: FC<Props> = () => {
  const router = useRouter();
  const login = async () => {
    router.push("/login");
  };

  return <Button onClick={login}>Login</Button>;
};
