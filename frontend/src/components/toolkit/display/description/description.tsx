"use client";

import { useState } from "react";

import { Text } from "@/ui/text";

import { DescriptionProps } from "./type";

const Description = ({
  value,
  maxLength = 50,
  lineClamp = 3,
  readMore = false,
  readMoreLabel = "Read More",
  readLessLabel = "Read Less",
  className,
  empty = "-",
  html = true,
}: DescriptionProps) => {
  const [expanded, setExpanded] = useState(false);

  if (!value?.trim()) {
    return <>{empty}</>;
  }

  const shouldTruncate = maxLength !== undefined && value.length > maxLength;

  const content =
    readMore && shouldTruncate && !expanded
      ? `${value.slice(0, maxLength).trimEnd()}...`
      : value;

  return (
    <div className={className}>
      <Text
        lineClamp={!expanded ? lineClamp : undefined}
        html={html ? content : undefined}
      >
        {!html ? content : undefined}
      </Text>

      {readMore && shouldTruncate && (
        <button
          type="button"
          className="mt-1 text-sm font-medium dark:text-primary dark:hover:text-primary/70 text-muted-foreground hover:text-primary-foreground/70"
          onClick={() => setExpanded((previous) => !previous)}
        >
          {expanded ? readLessLabel : readMoreLabel}
        </button>
      )}
    </div>
  );
};

export default Description;
