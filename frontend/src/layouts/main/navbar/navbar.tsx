"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import { Button, IconButton, useTheme } from "@/ui";
import Link from "@/ui/link";
import { useSession } from "@/hooks";
import { resolveRoute } from "@/config/routes";

import { NAV_LINKS } from "./constant";

const getHref = (item: (typeof NAV_LINKS)[number]) => {
  const path = resolveRoute(item.href);

  return "hash" in item && item.hash ? `${path}#${item.hash}` : path;
};

const MainNavbar = () => {
  const { mode, toggleMode, icons } = useTheme();
  const { role, isLoggedIn, isChecking } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const authActions = (fullWidth = false) => {
    if (isChecking) {
      return <span className="h-9 w-36 animate-pulse rounded-lg bg-muted" />;
    }

    if (isLoggedIn) {
      return (
        <Button
          label="Dashboard"
          size="sm"
          variant="primary"
          href="dashboard"
          linkProps={{ params: { role } }}
          icon="dashboard"
          iconPosition="left"
          fullWidth={fullWidth}
          className="rounded-lg"
        />
      );
    }

    return (
      <>
        <Button
          label="Sign in"
          size="sm"
          variant="outline"
          href="auth.login"
          fullWidth={fullWidth}
          className="rounded-lg"
        />
        <Button
          label="Get Started Free"
          size="sm"
          variant="primary"
          href="auth.register"
          fullWidth={fullWidth}
          className="rounded-lg"
        />
      </>
    );
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-4">
      <div
        className={`mx-auto w-full max-w-6xl rounded-lg border backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? "border-border bg-background/50 shadow-lg shadow-black/5"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-4 px-3 md:px-4">
          <Link
            href="home"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <Image
              src="/images/logo/logo.png"
              alt="Billaro"
              width={40}
              height={40}
              className="size-9 rounded-full object-contain transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110"
              priority
            />
            <span className="font-secondary text-xl font-extrabold tracking-tight text-foreground">
              Billaro
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={getHref(item)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/15 hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <IconButton
              icon={mode === "dark" ? icons.mode.light : icons.mode.dark}
              title={mode === "dark" ? "Light theme" : "Dark theme"}
              onClick={toggleMode}
            />

            <div className="hidden items-center gap-2 sm:flex">
              {authActions()}
            </div>

            <IconButton
              icon={open ? "menuClose" : "menu"}
              title="Menu"
              onClick={() => setOpen((current) => !current)}
              className="md:hidden"
            />
          </div>
        </div>

        {open && (
          <div className="border-t border-border px-3 pb-3 pt-2 md:hidden">
            <nav className="flex flex-col">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={getHref(item)}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-primary/15"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
              {authActions(true)}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default MainNavbar;
