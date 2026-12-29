"use client";

import { Button, Section } from "@/ui";
import { Empty } from "@/ui/error/empty";
import { Icon } from "@/ui/icon";

import { sectionClassName } from "../constant";
import { DashboardPanelProps, DashboardRowProps } from "./type";

const DashboardPanel = ({
  title,
  info,
  actionLabel,
  onAction,
  emptyMessage,
  emptyIcon = "folderOpen",
  loading = false,
  isEmpty = false,
  children,
  compact = false,
}: DashboardPanelProps) => {
  const rightContent =
    info || (actionLabel && onAction) ? (
      <>
        {info ? (
          <Icon
            icon="info"
            size={16}
            title={info}
            className="cursor-help text-muted-foreground"
          />
        ) : null}
        {actionLabel && onAction ? (
          <Button
            type="button"
            label={actionLabel}
            variant="outline"
            size="xs"
            onClick={onAction}
          />
        ) : null}
      </>
    ) : null;

  return (
    <Section
      title={title}
      className={`min-w-0 ${sectionClassName}`}
      rightContent={rightContent}
    >
      {loading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Loading...
        </p>
      ) : isEmpty ? (
        <Empty
          icon={emptyIcon}
          message={emptyMessage}
          className={compact ? "py-4" : "py-6"}
        />
      ) : (
        <div className="space-y-2">{children}</div>
      )}
    </Section>
  );
};

const DashboardRow = ({
  icon,
  iconClassName = "bg-primary/10 text-primary",
  media,
  title,
  code,
  subtitle,
  meta,
  value,
  onClick,
}: DashboardRowProps) => {
  const content = (
    <>
      {media ? (
        <div className="shrink-0">{media}</div>
      ) : icon ? (
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
        >
          <Icon icon={icon} className="text-sm" />
        </span>
      ) : null}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{title}</p>

        {code || subtitle ? (
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            {code ? <span className="shrink-0">{code}</span> : null}
            {code && subtitle ? <span className="shrink-0">|</span> : null}
            {subtitle ? (
              <span className="inline-flex min-w-0 items-center gap-1 truncate">
                {subtitle}
              </span>
            ) : null}
          </div>
        ) : null}

        {meta ? <div className="mt-1">{meta}</div> : null}
      </div>

      {value ? (
        <div className="shrink-0 self-center text-right text-sm font-semibold">
          {value}
        </div>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-muted/5 px-2.5 py-2.5 text-left transition hover:border-primary/30 hover:bg-muted/15"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-muted/5 px-2.5 py-2.5">
      {content}
    </div>
  );
};

export { DashboardPanel, DashboardRow };
