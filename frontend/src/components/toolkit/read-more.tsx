"use client";

import { useState } from "react";

const LIMIT = 30;

const ReadMore = ({ text }: { text?: string | null }) => {
  const [open, setOpen] = useState(false);

  if (!text) {
    return "-";
  }

  if (text.length <= LIMIT) {
    return text;
  }

  return (
    <span className="max-w-xs whitespace-normal">
      {open ? text : `${text.slice(0, LIMIT)}... `}
      <button
        type="button"
        className="text-primary"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "less" : "read more"}
      </button>
    </span>
  );
};

export default ReadMore;
