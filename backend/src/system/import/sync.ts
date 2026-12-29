const syncLoader = {} as const;

const sync = <T extends keyof typeof syncLoader>(key: T) => {
  return syncLoader[key];
};

export { syncLoader, sync };
