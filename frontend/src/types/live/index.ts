type ViewerType = { id: number; name: string };

type LiveMessage =
  | { type: "ready" }
  | { type: "refresh" }
  | { type: "changed"; declarationId: number }
  | { type: "viewers"; declarationId: number; viewers: ViewerType[] };

export type { LiveMessage, ViewerType };
