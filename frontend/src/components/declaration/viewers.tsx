import { Icon } from "@/ui";
import { ViewerType } from "@/types/live";

/** Who else has this declaration open right now. */
const Viewers = ({ viewers }: { viewers: ViewerType[] }) => (
  // Always there, so that screen readers notice when it changes
  <div role="status" className="text-sm text-muted-foreground">
    {viewers.length > 0 && (
      <span className="flex flex-wrap items-center gap-2">
        <Icon icon="eye" size={16} />
        Also viewing now: {viewers.map(({ name }) => name).join(", ")}
      </span>
    )}
  </div>
);

export { Viewers };
