"use client";

import { useRouter } from "next/navigation";

import { HeaderLayoutProps } from "./type";
import { IconButton } from "../../button";
import { DataGridType } from "../../datagrid";
import Link from "../../link";
import { Icon } from "@/ui/icon";

const Header = ({
  title,
  actions,
  children,
  template: Template,
  showToggle,
  layout = DataGridType.TABLE,
  onToggle,
  back = false,
  onBack,
  breadcrumb,
  description,
}: HeaderLayoutProps) => {
  const router = useRouter();

  if (Template) return <Template />;

  return (
    <header className="border-b border-border pb-3">
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className="mb-3 flex items-center gap-1 text-sm text-muted-foreground">
          {breadcrumb.map((item, index) => {
            const isLast = index === breadcrumb.length - 1;

            return (
              <span key={`${item.label}-${index}`} className="flex gap-1 items-center">
                {index > 0 && <Icon icon="greaterThen" className="size-2.5" />}

                {item.href && !isLast ? (
                  <Link href={item.href} params={item.params} className="hover:text-foreground">
                    {item.label}
                  </Link>
                ) : (
                  <span className={isLast ? "text-foreground" : undefined}>{item.label}</span>
                )}
              </span>
            );
          })}
        </nav>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {back && <IconButton icon="arrowLeft" title="Back" onClick={onBack ?? (() => router.back())} />}
          <div>
            {title && <h1 className="text-xl font-semibold">{title}</h1>}
            {description && <p className=" text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>

        {actions?.map((action, index) => (
          <IconButton key={index} className="h-8 w-8 p-1" {...action} />
        ))}
        <div className="w-fit flex items-center gap-1">
          {children}
          <div className="flex items-center gap-2">
            {showToggle && (
              <IconButton
                className="bg-primary text-button-text"
                icon={layout === DataGridType.TABLE ? "layout" : "table"}
                onClick={onToggle ? () => onToggle(layout) : () => console.warn("onToggle props has no value")}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
