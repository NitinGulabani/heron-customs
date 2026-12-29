"use client";

import { createContext, useContext } from "react";
import { FieldItemContextValue } from "./type";

const FieldItemContext = createContext<FieldItemContextValue | null>(null);

const useFieldItemContext = () => {
  const context = useContext(FieldItemContext);

  if (!context) {
    throw new Error("useFieldItemContext must be used inside FieldItem");
  }

  return context;
};

export { FieldItemContext, useFieldItemContext };
