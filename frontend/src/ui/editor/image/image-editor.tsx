"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CloudimageCrop, type CloudimageCropElement } from "@cloudimage/image-crop/react";

import { Button, IconButton } from "@/ui/button";

import type { ImageEditorProps } from "./type";

type AspectOption = {
  label: string;
  value: string;
};

type TransformState = {
  rotation: number;
  quarterTurns: number;
  flipH: boolean;
  flipV: boolean;
  scale: number;
};

const aspectOptions: AspectOption[] = [
  { label: "Free", value: "free" },
  { label: "1 : 1", value: "square" },
  { label: "4 : 3", value: "4:3" },
  { label: "3 : 4", value: "3:4" },
  { label: "16 : 9", value: "16:9" },
  { label: "9 : 16", value: "9:16" },
];

const MIN_SCALE = 0.5;
const MAX_SCALE = 5;
const DEFAULT_SCALE = 1;

const ImageEditor = ({ file, onCancel, onApply, aspect, maxSize = 1, quality = 0.8 }: ImageEditorProps) => {
  const cropRef = useRef<CloudimageCropElement>(null);

  const [imageUrl, setImageUrl] = useState("");

  const initialShape = aspect !== undefined ? `${aspect}` : "free";

  const [cropShape, setCropShape] = useState(initialShape);

  const [transform, setTransform] = useState<TransformState>({
    rotation: 0,
    quarterTurns: 0,
    flipH: false,
    flipV: false,
    scale: DEFAULT_SCALE,
  });

  const [isReady, setIsReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  /*
   * --------------------------------------------------------------------------
   * Object URL
   * --------------------------------------------------------------------------
   */

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);

    setImageUrl(objectUrl);
    setCropShape(initialShape);
    setIsReady(false);
    setHasChanges(false);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file, initialShape]);

  /*
   * --------------------------------------------------------------------------
   * Available crop shapes
   * --------------------------------------------------------------------------
   */

  const availableShapes = useMemo(() => {
    if (aspect !== undefined) {
      return [initialShape];
    }

    return aspectOptions.map((option) => option.value);
  }, [aspect, initialShape]);

  /*
   * --------------------------------------------------------------------------
   * Sync library state -> React UI
   * --------------------------------------------------------------------------
   */

  const syncTransformState = useCallback(() => {
    const editor = cropRef.current;

    if (!editor) {
      return;
    }

    try {
      const state = editor.getTransformState();

      setTransform({
        rotation: state.rotation ?? 0,
        quarterTurns: state.quarterTurns ?? 0,
        flipH: Boolean(state.flipH),
        flipV: Boolean(state.flipV),
        scale: state.scale ?? DEFAULT_SCALE,
      });

      setHasChanges(true);
    } catch {
      // The library can reject calls before initialization.
      // Ignore here because the ready event will establish the valid state.
    }
  }, []);

  /*
   * --------------------------------------------------------------------------
   * Ready
   * --------------------------------------------------------------------------
   */

  const handleReady = useCallback(() => {
    setIsReady(true);
    syncTransformState();
  }, [syncTransformState]);

  /*
   * --------------------------------------------------------------------------
   * Aspect ratio
   * --------------------------------------------------------------------------
   */

  const handleAspectChange = useCallback(
    (value: string) => {
      if (!isReady) {
        return;
      }

      cropRef.current?.setCropShape(value);
      setCropShape(value);
      setHasChanges(true);
    },
    [isReady],
  );

  /*
   * --------------------------------------------------------------------------
   * Rotation
   * --------------------------------------------------------------------------
   */

  const rotateLeft = useCallback(() => {
    if (!isReady) {
      return;
    }

    cropRef.current?.rotateLeft();
    syncTransformState();
  }, [isReady, syncTransformState]);

  const rotateRight = useCallback(() => {
    if (!isReady) {
      return;
    }

    const editor = cropRef.current;

    if (!editor) {
      return;
    }

    editor.setRotation(transform.rotation - 90);

    syncTransformState();
  }, [isReady, syncTransformState, transform.rotation]);

  /*
   * --------------------------------------------------------------------------
   * Fine rotation
   * --------------------------------------------------------------------------
   */

  const handleRotationChange = useCallback(
    (value: number) => {
      if (!isReady) {
        return;
      }

      cropRef.current?.setRotation(value);
      syncTransformState();
    },
    [isReady, syncTransformState],
  );

  /*
   * --------------------------------------------------------------------------
   * Flip
   * --------------------------------------------------------------------------
   */

  const flipHorizontal = useCallback(() => {
    if (!isReady) {
      return;
    }

    cropRef.current?.flipHorizontal();
    syncTransformState();
  }, [isReady, syncTransformState]);

  const flipVertical = useCallback(() => {
    if (!isReady) {
      return;
    }

    const editor = cropRef.current;

    if (!editor) {
      return;
    }

    // Vertical flip = horizontal flip + 180° rotation.
    editor.flipHorizontal();
    editor.setRotation(transform.rotation + 180);

    syncTransformState();
  }, [isReady, syncTransformState, transform.rotation]);

  /*
   * --------------------------------------------------------------------------
   * Zoom
   * --------------------------------------------------------------------------
   */

  const handleZoomChange = useCallback(
    (value: number) => {
      if (!isReady) {
        return;
      }

      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

      cropRef.current?.setScale(scale);

      setTransform((current) => ({
        ...current,
        scale,
      }));

      setHasChanges(true);
    },
    [isReady],
  );

  const zoomOut = useCallback(() => {
    handleZoomChange(Math.max(MIN_SCALE, transform.scale - 0.25));
  }, [handleZoomChange, transform.scale]);

  const zoomIn = useCallback(() => {
    handleZoomChange(Math.min(MAX_SCALE, transform.scale + 0.25));
  }, [handleZoomChange, transform.scale]);

  /*
   * --------------------------------------------------------------------------
   * Reset
   * --------------------------------------------------------------------------
   */

  const reset = useCallback(() => {
    if (!isReady) {
      return;
    }

    cropRef.current?.reset();

    setCropShape(initialShape);

    setTransform({
      rotation: 0,
      quarterTurns: 0,
      flipH: false,
      flipV: false,
      scale: DEFAULT_SCALE,
    });

    setHasChanges(false);
  }, [initialShape, isReady]);

  /*
   * --------------------------------------------------------------------------
   * Apply
   * --------------------------------------------------------------------------
   */

  const handleApply = useCallback(async () => {
    const editor = cropRef.current;

    if (!editor || !isReady || isProcessing) {
      return;
    }

    try {
      setIsProcessing(true);

      const blob = await editor.toBlob(file.type || "image/jpeg", 0.95);
      const croppedFile = new File([blob], file.name, {
        type: blob.type || file.type || "image/jpeg",
        lastModified: Date.now(),
      });

      await onApply(croppedFile);
    } catch (error) {
      console.error("Failed to apply image edits:", error);
    } finally {
      setIsProcessing(false);
    }
  }, [file.name, file.type, isProcessing, isReady, maxSize, onApply, quality]);

  /*
   * --------------------------------------------------------------------------
   * Keyboard shortcuts
   * --------------------------------------------------------------------------
   */

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isProcessing || !isReady) {
        return;
      }

      const target = event.target as HTMLElement | null;

      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT") {
        return;
      }

      switch (event.key.toLowerCase()) {
        case "r":
          event.preventDefault();
          rotateRight();
          break;

        case "f":
          event.preventDefault();
          flipHorizontal();
          break;

        case "0":
          event.preventDefault();
          reset();
          break;

        case "+":
        case "=":
          event.preventDefault();
          zoomIn();
          break;

        case "-":
        case "_":
          event.preventDefault();
          zoomOut();
          break;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [flipHorizontal, isProcessing, isReady, onCancel, reset, rotateRight, zoomIn, zoomOut]);

  /*
   * --------------------------------------------------------------------------
   * Derived values
   * --------------------------------------------------------------------------
   */

  const rotationLabel = transform.rotation === 0 ? "0°" : `${Math.round(transform.rotation)}°`;

  const zoomPercentage = `${Math.round(transform.scale * 100)}%`;

  /*
   * --------------------------------------------------------------------------
   * Render
   * --------------------------------------------------------------------------
   */

  return (
    <div className="fixed inset-0 z-1000 flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      {/* ------------------------------------------------------------------ */}
      {/* Header */}
      {/* ------------------------------------------------------------------ */}

      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
            <span className="text-sm font-semibold">✦</span>
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold">Edit image</h2>

            <p className="truncate text-xs text-muted-foreground">Crop, rotate, flip and adjust your image</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && <span className="hidden text-xs text-muted-foreground sm:block">Unsaved changes</span>}

          <IconButton icon="close" size="sm" title="Close" disabled={isProcessing} onClick={onCancel} />
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Workspace */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* -------------------------------------------------------------- */}
        {/* Main editor */}
        {/* -------------------------------------------------------------- */}

        <main className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-muted/60">
          <div className="absolute inset-0 flex items-center justify-center">
            {imageUrl && (
              <CloudimageCrop
                ref={cropRef}
                src={imageUrl}
                variant="classic"
                cropShape={cropShape}
                availableShapes={availableShapes}
                theme="light"
                showToolbar={false}
                showGrid="interaction"
                minScale={MIN_SCALE}
                maxScale={MAX_SCALE}
                className="block h-full w-full"
                style={{
                  display: "block",
                  width: "100%",
                  height: "100%",
                }}
                onReady={handleReady}
                onChange={syncTransformState}
                onError={({ error }) => {
                  console.error("Image crop error:", error);
                }}
              />
            )}
          </div>

          {/* ------------------------------------------------------------ */}
          {/* Editor status */}
          {/* ------------------------------------------------------------ */}

          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-border/70 bg-background/90 px-3 py-2 text-xs shadow-sm backdrop-blur">
            <span className="font-medium">{rotationLabel}</span>

            <span className="text-muted-foreground">•</span>

            <span className="text-muted-foreground">{zoomPercentage}</span>

            {transform.flipH && (
              <>
                <span className="text-muted-foreground">•</span>

                <span className="text-muted-foreground">H flip</span>
              </>
            )}

            {transform.flipV && (
              <>
                <span className="text-muted-foreground">•</span>

                <span className="text-muted-foreground">V flip</span>
              </>
            )}
          </div>

          {/* ------------------------------------------------------------ */}
          {/* Loading overlay */}
          {/* ------------------------------------------------------------ */}

          {!isReady && imageUrl && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
              <div className="rounded-lg border border-border bg-background px-4 py-3 text-sm shadow-sm">Loading image…</div>
            </div>
          )}
        </main>

        {/* -------------------------------------------------------------- */}
        {/* Desktop controls */}
        {/* -------------------------------------------------------------- */}

        <aside className="hidden w-70 shrink-0 overflow-y-auto border-l border-border bg-background lg:flex lg:flex-col">
          <div className="flex-1 space-y-6 p-5">
            {/* -------------------------------------------------------- */}
            {/* Crop */}
            {/* -------------------------------------------------------- */}

            {aspect === undefined && (
              <section>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold">Crop</h3>

                  <p className="text-xs text-muted-foreground">Choose the output aspect ratio</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {aspectOptions.map((option) => (
                    <Button
                      key={option.value}
                      label={option.label}
                      size="sm"
                      variant={cropShape === option.value ? "primary" : "outline"}
                      disabled={!isReady || isProcessing}
                      onClick={() => handleAspectChange(option.value)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* -------------------------------------------------------- */}
            {/* Transform */}
            {/* -------------------------------------------------------- */}

            <section>
              <div className="mb-3">
                <h3 className="text-sm font-semibold">Transform</h3>

                <p className="text-xs text-muted-foreground">Rotate and mirror the image</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <IconButton icon="rotateLeft" size="sm" title="Rotate left 90°" disabled={!isReady || isProcessing} onClick={rotateLeft} />

                <IconButton
                  icon="rotateRight"
                  size="sm"
                  title="Rotate right 90°"
                  disabled={!isReady || isProcessing}
                  onClick={() => {
                    if (!isReady) {
                      return;
                    }

                    cropRef.current?.rotateLeft();
                    cropRef.current?.rotateLeft();
                    cropRef.current?.rotateLeft();

                    syncTransformState();
                  }}
                />

                <Button
                  label="Flip horizontal"
                  size="sm"
                  variant={transform.flipH ? "primary" : "outline"}
                  disabled={!isReady || isProcessing}
                  onClick={flipHorizontal}
                />

                <Button
                  label="Flip vertical"
                  size="sm"
                  variant={transform.flipV ? "primary" : "outline"}
                  disabled={!isReady || isProcessing}
                  onClick={flipVertical}
                />
              </div>
            </section>

            {/* -------------------------------------------------------- */}
            {/* Fine rotation */}
            {/* -------------------------------------------------------- */}

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Fine rotation</h3>

                  <p className="text-xs text-muted-foreground">Straighten between -45° and 45°</p>
                </div>

                <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums">{rotationLabel}</span>
              </div>

              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={Math.max(-45, Math.min(45, transform.rotation))}
                disabled={!isReady || isProcessing}
                onChange={(event) => handleRotationChange(Number(event.target.value))}
                className="h-2 w-full cursor-pointer accent-primary"
                aria-label="Fine image rotation"
              />

              <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                <span>-45°</span>
                <span>0°</span>
                <span>45°</span>
              </div>
            </section>

            {/* -------------------------------------------------------- */}
            {/* Zoom */}
            {/* -------------------------------------------------------- */}

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Zoom</h3>

                  <p className="text-xs text-muted-foreground">Pinch, wheel or use the control</p>
                </div>

                <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums">{zoomPercentage}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button label="−" size="sm" variant="outline" disabled={!isReady || isProcessing || transform.scale <= MIN_SCALE} onClick={zoomOut} />

                <input
                  type="range"
                  min={MIN_SCALE}
                  max={MAX_SCALE}
                  step={0.05}
                  value={transform.scale}
                  disabled={!isReady || isProcessing}
                  onChange={(event) => handleZoomChange(Number(event.target.value))}
                  className="h-2 min-w-0 flex-1 cursor-pointer accent-primary"
                  aria-label="Image zoom"
                />

                <Button label="+" size="sm" variant="outline" disabled={!isReady || isProcessing || transform.scale >= MAX_SCALE} onClick={zoomIn} />
              </div>
            </section>

            {/* -------------------------------------------------------- */}
            {/* Reset */}
            {/* -------------------------------------------------------- */}

            <section className="border-t border-border pt-5">
              <Button label="Reset all changes" size="sm" variant="outline" disabled={!isReady || isProcessing || !hasChanges} onClick={reset} />
            </section>

            {/* -------------------------------------------------------- */}
            {/* Shortcuts */}
            {/* -------------------------------------------------------- */}

            <section className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="mb-2 text-xs font-medium">Keyboard shortcuts</p>

              <div className="space-y-1 text-[11px] text-muted-foreground">
                <div className="flex justify-between">
                  <span>Rotate</span>
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5">R</kbd>
                </div>

                <div className="flex justify-between">
                  <span>Flip</span>
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5">F</kbd>
                </div>

                <div className="flex justify-between">
                  <span>Zoom</span>
                  <span>
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">+</kbd> /{" "}
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">-</kbd>
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Reset</span>
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5">0</kbd>
                </div>
              </div>
            </section>
          </div>
        </aside>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Mobile controls */}
      {/* ---------------------------------------------------------------- */}

      <div className="shrink-0 border-t border-border bg-background lg:hidden">
        <div className="overflow-x-auto border-b border-border">
          <div className="flex min-w-max items-center gap-2 p-3">
            {aspect === undefined &&
              aspectOptions.map((option) => (
                <Button
                  key={option.value}
                  label={option.label}
                  size="sm"
                  variant={cropShape === option.value ? "primary" : "outline"}
                  disabled={!isReady || isProcessing}
                  onClick={() => handleAspectChange(option.value)}
                />
              ))}

            <div className="mx-1 h-6 w-px bg-border" />

            <IconButton icon="rotateLeft" size="sm" title="Rotate left" disabled={!isReady || isProcessing} onClick={rotateLeft} />

            <IconButton
              icon="rotateRight"
              size="sm"
              title="Rotate right"
              disabled={!isReady || isProcessing}
              onClick={() => {
                cropRef.current?.rotateLeft();
                cropRef.current?.rotateLeft();
                cropRef.current?.rotateLeft();
                syncTransformState();
              }}
            />

            <Button
              label="Flip H"
              size="sm"
              variant={transform.flipH ? "primary" : "outline"}
              disabled={!isReady || isProcessing}
              onClick={flipHorizontal}
            />

            <Button
              label="Flip V"
              size="sm"
              variant={transform.flipV ? "primary" : "outline"}
              disabled={!isReady || isProcessing}
              onClick={flipVertical}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-3">
          <Button label="−" size="sm" variant="outline" disabled={!isReady || isProcessing || transform.scale <= MIN_SCALE} onClick={zoomOut} />

          <input
            type="range"
            min={MIN_SCALE}
            max={MAX_SCALE}
            step={0.05}
            value={transform.scale}
            disabled={!isReady || isProcessing}
            onChange={(event) => handleZoomChange(Number(event.target.value))}
            className="h-2 min-w-0 flex-1 cursor-pointer accent-primary"
            aria-label="Image zoom"
          />

          <Button label="+" size="sm" variant="outline" disabled={!isReady || isProcessing || transform.scale >= MAX_SCALE} onClick={zoomIn} />

          <span className="min-w-11 text-right text-xs font-medium tabular-nums">{zoomPercentage}</span>
        </div>

        <div className="px-4 pb-3">
          <input
            type="range"
            min={-45}
            max={45}
            step={1}
            value={Math.max(-45, Math.min(45, transform.rotation))}
            disabled={!isReady || isProcessing}
            onChange={(event) => handleRotationChange(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-primary"
            aria-label="Fine image rotation"
          />
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Footer */}
      {/* ---------------------------------------------------------------- */}

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-background px-4 py-3 sm:px-6">
        <Button label="Reset" size="sm" variant="outline" disabled={!isReady || isProcessing || !hasChanges} onClick={reset} />

        <div className="flex items-center gap-2">
          <Button label="Cancel" size="sm" variant="cancel" disabled={isProcessing} onClick={onCancel} />

          <Button label="Apply changes" icon="check" size="sm" variant="primary" loading={isProcessing} disabled={!isReady} onClick={handleApply} />
        </div>
      </footer>
    </div>
  );
};

export default ImageEditor;
