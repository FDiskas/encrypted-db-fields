"use client";

import type { FC } from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface Props {
  className?: string;
}
export const LogoutButton: FC<Props> = () => {
  const router = useRouter();
  const logout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          toast.success("Logged out");
        },
        onError: (error) => {
          toast.error(error.error.message);
        },
      },
    });
  };

  return <Button onClick={logout}>Logout</Button>;
};
