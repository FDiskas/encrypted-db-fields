import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Logo from "@/../public/globe.svg";
import { buttonVariants } from "@/components/ui/button";

interface Props extends LayoutProps<"/login"> {
  // TODO: remove/add
  foo: string;
}

const LoginLayout = async (props: Props) => {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center">
      <Link
        href="/"
        className={buttonVariants({
          variant: "outline",
          className: "absolute left-4 top-4",
        })}
      >
        <ArrowLeftIcon />
        Back
      </Link>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 self-center font-medium"
        >
          <Image src={Logo} alt="logo" width={32} height={32} /> Logo
        </Link>
        {props.children}
        <div className="text-balance text-center text-xs text-muted-foreground">
          By Clicking continue, you agree to our{" "}
          <span className="hover:text-primary hover:underline">
            Terms of service
          </span>{" "}
          and{" "}
          <span className="hover:text-primary hover:underline">
            Privacy policy
          </span>
        </div>
      </div>
    </div>
  );
};

export const metadata: Metadata = {
  title: "LoginLayout",
  description: "Login Layout.",
};

export default LoginLayout;
