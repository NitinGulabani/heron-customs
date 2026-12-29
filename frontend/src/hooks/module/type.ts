type ModuleAccessResult = {
  /** True when the module is allowed (or not feature-gated). */
  allowed: boolean;
  /** Resolved backend module id, when known. */
  moduleId: number | string | null;
  /** True while the module list used for id resolution is loading. */
  isLoading: boolean;
};

export type { ModuleAccessResult };
