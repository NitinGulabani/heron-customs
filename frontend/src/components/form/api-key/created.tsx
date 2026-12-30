import { useState } from "react";

import { Button } from "@/ui/button";

import { NewApiKeyType } from "@/types/api-key";

type CreatedKeyProps = { apiKey: NewApiKeyType; close: () => void };

/** The only time that the key can be seen. */
const CreatedKey = ({ apiKey, close }: CreatedKeyProps) => {
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey.key);
      setMessage("Copied");
    } catch {
      // Browsers only allow copying over HTTPS or on localhost
      setMessage("Select the key and copy it yourself");
    }
  };

  return (
    <div className="space-y-4 w-full p-2">
      <p className="text-sm">
        Copy this key now and keep it safe. It is not shown again. If it gets lost, revoke it and
        create a new one.
      </p>

      <code className="block select-all break-all rounded border border-border bg-muted p-3 text-sm">
        {apiKey.key}
      </code>

      <div className="flex items-center justify-end gap-2">
        <span role="status" className="text-sm text-muted-foreground">
          {message}
        </span>
        <Button icon="clipboard" label="Copy" onClick={copy} />
        <Button icon="check" label="Done" onClick={close} />
      </div>
    </div>
  );
};

export { CreatedKey };
