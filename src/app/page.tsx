import { headers } from "next/headers";

import { LogoutButton } from "@/app/(auth)/login/_components/LogoutButton";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="p-24">
      <ThemeToggle />
      {session && (
        <>
          <p>{session.user.name}</p>
          <LogoutButton />
        </>
      )}
    </div>
  );
}
