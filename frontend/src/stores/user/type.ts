type UserStore = {
  user: any | null;
  setUser: (user: any | null) => void;
  clearUser: () => void;
};

export type { UserStore };
