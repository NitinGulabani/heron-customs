"use client";

import { useContext } from "react";

import UploadContext from "./context";

const useUploadContext = () => {
  const context = useContext(UploadContext);

  if (!context) {
    throw new Error("useUploadContext must be used within UploadProvider.");
  }

  return context;
};

export { useUploadContext };
