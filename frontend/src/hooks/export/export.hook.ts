"use client";

import { useCallback, useMemo } from "react";

import { buildExportFilename, exporters } from "./helper";
import type {
  ExportHandlerOptions,
  ExportType,
  UseExportOptions,
} from "./type";

const useExport = ({ name, fromDate, toDate }: UseExportOptions) => {
  const filename = useMemo(
    () => buildExportFilename(name, fromDate, toDate),
    [name, fromDate, toDate],
  );

  const exportFile = useCallback(
    <T>(type: ExportType, options: ExportHandlerOptions<T>) => {
      const exporter = exporters[type];

      if (!exporter) {
        throw new Error(`Unsupported export type: ${type}`);
      }

      return exporter({
        filename,
        ...options,
      });
    },
    [filename],
  );

  return { exportFile };
};

export { useExport };
