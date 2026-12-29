"use client";

import Image from "next/image";

import { Button } from "@/ui";

import { MainHeroProps } from "./type";

const MainHero = ({
  title = "Easy quotation. Fast invoice.",
  description = "Run quotations, invoices, inventory, and reports from one workspace built for growing businesses.",
  primaryLabel = "Get Started",
  primaryHref = "auth.register",
  secondaryLabel = "View Plans",
  secondaryHref = "#plans",
}: MainHeroProps) => (
  <section className="relative min-h-[88vh] overflow-hidden border-b border-border">
    <Image
      src="/images/layout/auth/auth-dark.png"
      alt=""
      fill
      priority
      className="object-cover"
    />
    <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--background)_92%,transparent)_0%,color-mix(in_srgb,var(--background)_78%,transparent)_42%,color-mix(in_srgb,var(--background)_35%,transparent)_100%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--primary)_22%,transparent),transparent_45%)]" />

    <div className="relative mx-auto flex min-h-[88vh] w-full max-w-6xl items-center px-4 py-20 md:px-6">
      <div className="max-w-xl animate-[fade-up_0.7s_ease_both]">
        <p className="font-secondary text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
          Billaro
        </p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-4 max-w-lg text-base text-muted-foreground sm:text-lg">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button
            label={primaryLabel}
            href={primaryHref}
            variant="primary"
            size="md"
          />
          {secondaryHref.startsWith("#") ? (
            <a
              href={secondaryHref}
              className="inline-flex h-10 items-center rounded-md border border-border bg-background/70 px-4 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-primary/10"
            >
              {secondaryLabel}
            </a>
          ) : (
            <Button
              label={secondaryLabel}
              href={secondaryHref}
              variant="outline"
              size="md"
            />
          )}
        </div>
      </div>
    </div>
  </section>
);

export default MainHero;
