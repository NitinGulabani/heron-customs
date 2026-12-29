import { create } from "zustand";

import { UserStore } from "./type";

const useUser = create<UserStore>((set) => ({
  user: null,

  setUser: (user) =>
    set({
      user,
    }),

  clearUser: () =>
    set({
      user: null,
    }),
}));

export { useUser };
