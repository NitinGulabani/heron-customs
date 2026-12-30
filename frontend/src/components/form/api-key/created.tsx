import { useState } from "react";

import { Button } from "@/ui/button";

type SecretOnceProps = { name: "key" | "secret"; value: string; hint: string; close: () => void };

/** The only time that a key or secret can be seen. */
const SecretOnce = ({ name, value, hint, close }: SecretOnceProps) => {
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied");
    } catch {
      // Browsers only allow copying over HTTPS or on localhost
      setMessage(`Select the ${name} and copy it yourself`);
    }
  };

  return (
    <div className="space-y-4 w-full p-2">
      <p className="text-sm">
        Copy this {name} now and keep it safe. It is not shown again. {hint}
      </p>

      <code className="block select-all break-all rounded border border-border bg-muted p-3 text-sm">
        {value}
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

export { SecretOnce };
