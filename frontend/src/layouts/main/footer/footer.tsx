"use client";

import Image from "next/image";

import { Button, Icon } from "@/ui";
import Link from "@/ui/link";
import { resolveRoute } from "@/config/routes";

import { FOOTER_CONTACT, FOOTER_LINKS } from "./constant";

const linkClass = "text-sm text-white/60 transition-colors hover:text-primary";

const MainFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#0b0b0b] text-white dark:border-t dark:border-border">
      <div className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      <Image
        src="/images/logo/logo.png"
        alt=""
        width={420}
        height={420}
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-16 size-96 rotate-12 object-contain opacity-[0.04]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/logo/logo.png"
              alt="Billaro"
              width={44}
              height={44}
              className="size-11 rounded-full object-contain"
            />
            <span className="font-secondary text-2xl font-extrabold tracking-tight">
              Billaro
            </span>
          </div>

          <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
            A complete business management solution for quotations, invoices,
            payments and more.
          </p>

          <ul className="mt-5 space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <Icon icon="mail" size={15} className="text-primary" />
              <a
                href={`mailto:${FOOTER_CONTACT.email}`}
                className="transition-colors hover:text-primary"
              >
                {FOOTER_CONTACT.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Icon icon="globe" size={15} className="text-primary" />
              <a
                href={`https://${FOOTER_CONTACT.website}`}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                {FOOTER_CONTACT.website}
              </a>
            </li>
          </ul>
        </div>

        {FOOTER_LINKS.map((group) => (
          <div key={group.title}>
            <p className="text-sm font-semibold text-white">{group.title}</p>
            <ul className="mt-4 space-y-2.5">
              {group.items.map((item) => {
                const path = resolveRoute(item.href);
                const href =
                  "hash" in item && item.hash ? `${path}#${item.hash}` : path;

                return (
                  <li key={`${group.title}-${item.label}`}>
                    {"hash" in item && item.hash ? (
                      <a href={href} className={linkClass}>
                        {item.label}
                      </a>
                    ) : (
                      <Link href={item.href} className={linkClass}>
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 text-xs text-white/50 md:flex-row md:items-center md:justify-between md:px-6">
          <p>© {year} Billaro. All rights reserved.</p>

          <Button
            label="Start Managing Your Business Today"
            href="auth.register"
            variant="primary"
            size="sm"
            icon="rocket"
            iconPosition="left"
          />

          <p>
            Made with <span className="text-primary">♥</span> by Signox
          </p>
        </div>
      </div>
    </footer>
  );
};

export default MainFooter;
