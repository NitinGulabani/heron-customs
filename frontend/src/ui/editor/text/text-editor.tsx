"use client";

import { FocusEvent, useEffect, useRef, useState } from "react";
import { Controller, FieldValues } from "react-hook-form";
import Quill from "quill";
import { addControls } from "quill/modules/toolbar.js";
import "quill/dist/quill.snow.css";

import { InputError, TextLength } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";
import { useTheme } from "@/ui/theme";

import { TEXT_EDITOR_TOOLBAR } from "./constant";
import { TextEditorType } from "./type";

const isEmptyHtml = (value: unknown) => {
  if (value === null || value === undefined) {
    return true;
  }

  const html = String(value).trim();

  return html === "" || html === "<p><br></p>";
};

const TextEditor = <T extends FieldValues>({
  name,
  control,
  placeholder,
  label,
  required,
  classes = "w-full",
  error,
  disabled = false,
  readonly = false,
  length,
  toolbar = true,
  variant = InputVariant.NORMAL,
}: TextEditorType<T>) => {
  const { textarea } = useTheme();
  const editorRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<Quill | null>(null);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const [focused, setFocused] = useState(false);
        const useBottomToolbar =
          variant === InputVariant.FIELDSET && toolbar;

        useEffect(() => {
          if (!editorRef.current || quillRef.current) return;

          /*
            Quill 2.0.3 toolbar.container:
            - array → builds controls and insertBefore the editor
            - HTMLElement → binds that container (FIELDSET bottom toolbar)
          */
          let toolbarModule: false | typeof TEXT_EDITOR_TOOLBAR | { container: HTMLElement };

          if (!toolbar) {
            toolbarModule = false;
          } else if (useBottomToolbar && toolbarRef.current) {
            addControls(toolbarRef.current, TEXT_EDITOR_TOOLBAR);
            toolbarModule = { container: toolbarRef.current };
          } else {
            toolbarModule = TEXT_EDITOR_TOOLBAR;
          }

          const quill = new Quill(editorRef.current, {
            theme: "snow",
            placeholder,
            readOnly: disabled || readonly,
            modules: {
              toolbar: toolbarModule,
            },
          });

          quillRef.current = quill;

          if (field.value) {
            quill.root.innerHTML = field.value;
          }

          quill.on("text-change", () => {
            const html = quill.root.innerHTML;

            field.onChange(html === "<p><br></p>" ? "" : html);
          });

          quill.on("selection-change", (range) => {
            setFocused(Boolean(range));
          });
        }, []);

        useEffect(() => {
          const quill = quillRef.current;

          if (!quill) return;

          quill.enable(!disabled && !readonly);

          if (field.value !== quill.root.innerHTML) {
            quill.root.innerHTML = field.value || "";
          }
        }, [field.value, disabled, readonly]);

        const activeError = fieldState.error || error;
        const hasValue = !isEmptyHtml(field.value);
        const isFloating =
          (variant === InputVariant.FIELDSET ||
            variant === InputVariant.CLASSIC) &&
          (focused || hasValue);

        const hideEmptyPlaceholder =
          (variant === InputVariant.FIELDSET ||
            variant === InputVariant.CLASSIC) &&
          !isFloating;

        useEffect(() => {
          const quill = quillRef.current;

          if (!quill) return;

          const nextPlaceholder =
            hideEmptyPlaceholder ||
            !placeholder ||
            placeholder.trim() === String(label ?? "").trim()
              ? ""
              : placeholder;

          quill.root.dataset.placeholder = nextPlaceholder;
        }, [hideEmptyPlaceholder, placeholder, label]);

        const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setFocused(false);
            field.onBlur();
          }
        };

        const legendLabel = label
          ? `${label}${required ? " *" : ""}`
          : "\u200B";

        const wrapperClassName = [
          "text-editor-wrapper",
          textarea.className,
          classes,
          activeError ? "editor-error" : "",
          disabled ? "editor-disabled" : "",
          readonly ? "editor-readonly" : "",
          variant === InputVariant.FIELDSET ? "text-editor-fieldset" : "",
          variant === InputVariant.CLASSIC
            ? "text-editor-classic input-classic"
            : "",
          toolbar ? "has-toolbar" : "",
          useBottomToolbar ? "toolbar-bottom" : "",
          isFloating ? "is-floating" : "",
          activeError ? "is-invalid" : "",
          disabled ? "is-disabled" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const editorNode = (
          <div ref={editorRef} id={name} className="text-editor" />
        );

        const bottomToolbarNode = useBottomToolbar ? (
          <div
            ref={toolbarRef}
            className="text-editor-toolbar"
            role="toolbar"
          />
        ) : null;

        const lengthNode =
          length !== undefined ? (
            <TextLength
              limit={length}
              value={field.value || ""}
              vertical="bottom"
              horizontal="right"
            />
          ) : null;

        if (variant === InputVariant.FIELDSET) {
          return (
            <div className="relative mb-3 w-full">
              {lengthNode}

              <div
                className={wrapperClassName}
                aria-invalid={activeError ? "true" : undefined}
                onFocus={() => setFocused(true)}
                onBlur={handleBlur}
              >
                {editorNode}
                {bottomToolbarNode}

                <fieldset
                  className="text-editor-fieldset-outline"
                  aria-hidden="true"
                >
                  <legend>
                    <span>{legendLabel}</span>
                  </legend>
                </fieldset>

                {label && (
                  <label
                    htmlFor={name}
                    className={[
                      "text-editor-fieldset-label",
                      isFloating ? "is-floating" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {label} {required && <span className="required">*</span>}
                  </label>
                )}
              </div>

              {activeError && <InputError error={activeError} />}
            </div>
          );
        }

        if (variant === InputVariant.CLASSIC) {
          return (
            <div className="relative mb-3 w-full">
              {lengthNode}

              <div
                className={wrapperClassName}
                aria-invalid={activeError ? "true" : undefined}
                onFocus={() => setFocused(true)}
                onBlur={handleBlur}
              >
                {editorNode}

                {label && (
                  <label
                    htmlFor={name}
                    className={[
                      "input-classic-label",
                      "text-editor-classic-label",
                      isFloating ? "is-floating" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {label} {required && <span className="required">*</span>}
                  </label>
                )}
              </div>

              {activeError && <InputError error={activeError} />}
            </div>
          );
        }

        return (
          <div className="relative mb-3 w-full">
            {label && (
              <label htmlFor={name} className="label">
                {label} {required && <span className="required">*</span>}
              </label>
            )}

            {lengthNode}

            <div className={wrapperClassName}>{editorNode}</div>

            {activeError && <InputError error={activeError} />}
          </div>
        );
      }}
    />
  );
};

export default TextEditor;
