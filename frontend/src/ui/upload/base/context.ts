"use client";

import { createContext } from "react";

import type { UploadContextValue } from "./type";

const UploadContext = createContext<UploadContextValue | null>(null);

export default UploadContext;
