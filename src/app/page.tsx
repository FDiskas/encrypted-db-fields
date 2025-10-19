import { headers } from "next/headers";

import { LoginButton } from "@/app/(auth)/login/_components/LoginButton";
import { LogoutButton } from "@/app/(auth)/login/_components/LogoutButton";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const data = await prisma.user.findFirst({
    where: { id: "CXM5sC65eJqGMWEkbHBTt4JZ3Hw5QGs1" },
  });

  return (
    <div className="p-24">
      <ThemeToggle />
      {JSON.stringify(data)}
      {session ? (
        <>
          <p>{JSON.stringify(session)}</p>
          <LogoutButton />
        </>
      ) : (
        <LoginButton />
      )}
    </div>
  );
}
