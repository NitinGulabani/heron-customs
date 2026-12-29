
import { ChangeEvent, useState } from "react";
import {
  Controller,
  ControllerFieldState,
  ControllerRenderProps,
  FieldValues,
  Path,
} from "react-hook-form";

import { Icon } from "@/ui/icon";
import { useTheme } from "@/ui/theme";

import InputError from "../error/input-error";
import { TextLength } from "./text-length";

import { InputSize, InputVariant } from "./enum";
import { InputType } from "./type";
import { labelClass, sizeClass } from "./constant";
import { Suggest } from "../suggestion";

const Input = <T extends FieldValues>({
  type = "text",
  icon,
  name,
  placeholder,
  value,
  className = "",
  label,
  required,
  control,
  disabled = false,
  toggleable = false,
  readonly = false,
  min,
  max,
  onChange,
  defaultValue,
  length,
  error,
  variant = InputVariant.FIELDSET,
  size = InputSize.SMALL,
  hideError = false,
  suggest,
}: InputType<T> & { name?: Path<T> }) => {
  const { input } = useTheme();

  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleToggle = () => {
    setVisible((current) => !current);
  };

  const iconConfig = icon
    ? {
        ...icon,
        icon: icon.name ?? "",
        onClick: icon.onClick,
      }
    : undefined;

  const resolvedIcon = toggleable
    ? {
        icon: visible ? "eye" : "eyeOff",
        onClick: handleToggle,
      }
    : iconConfig;

  const hasIcon = Boolean(toggleable || icon);

  const renderIcon = () => {
    if (!hasIcon) {
      return null;
    }

    const iconClassName = ["z-10 size-5", input.iconClassName]
      .filter(Boolean)
      .join(" ");

    const wrapperClassName = ["input-icon", toggleable ? "is-toggle" : ""]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={wrapperClassName}>
        <Icon {...resolvedIcon} className={iconClassName} />
      </div>
    );
  };

  const renderInput = (
    field?: ControllerRenderProps<FieldValues, string>,
    fieldState?: ControllerFieldState,
  ) => {
    const isRHF = Boolean(field);
    const fieldError = fieldState?.error ?? error;

    const currentValue = isRHF
      ? (field?.value ?? "")
      : (value ?? defaultValue ?? "");

    const hasValue =
      currentValue !== null &&
      currentValue !== undefined &&
      String(currentValue).length > 0;

    const isFloating =
      variant === InputVariant.CLASSIC && (focused || hasValue);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const rawValue = event.target.value;

      const nextValue =
        type === "number"
          ? rawValue === ""
            ? null
            : event.target.valueAsNumber
          : rawValue;

      if (isRHF) {
        field?.onChange(nextValue);
        return;
      }

      onChange?.({
        ...event,
        target: {
          ...event.target,
          value: nextValue,
        },
      } as ChangeEvent<HTMLInputElement>);
    };

    const handleFocus = () => {
      setFocused(true);
    };

    const handleBlur = () => {
      setFocused(false);
      field?.onBlur();
    };

    const inputProps = isRHF
      ? {
          value: field?.value ?? "",
          onChange: handleChange,
        }
      : value !== undefined
        ? {
            value: value ?? "",
            onChange: handleChange,
          }
        : {
            defaultValue,
            onChange: handleChange,
          };

    const inputClassName = [
      input.className,
      "input",
      sizeClass[size],
      hasIcon ? "has-icon" : "",
      "text-sm transition-all duration-200",
    ]
      .filter(Boolean)
      .join(" ");

    const commonProps = {
      type: toggleable ? (visible ? "text" : "password") : type,

      placeholder:
        variant === InputVariant.CLASSIC
          ? isFloating
            ? placeholder
            : ""
          : placeholder,

      disabled,
      id: name,
      min,
      max,
      readOnly: readonly,

      "aria-invalid": Boolean(fieldError) || undefined,

      onFocus: handleFocus,
      onBlur: handleBlur,

      ...inputProps,

      className: inputClassName,
    };

    const renderLength = () => {
      if (!length) {
        return null;
      }

      return (
        <TextLength
          limit={length}
          value={currentValue}
          vertical="center"
          horizontal="right"
        />
      );
    };

    const renderNormal = () => (
      <div className="relative w-full">
        {renderIcon()}

        <input {...commonProps} />

        {renderLength()}
      </div>
    );

    const renderFieldset = () => {
      const isFieldsetFloating = focused || hasValue;

      const rootClassName = [
        "input-fieldset",
        disabled ? "is-disabled" : "",
        fieldError ? "is-invalid" : "",
        isFieldsetFloating ? "is-floating" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const legendLabel = label ? `${label}${required ? " *" : ""}` : "\u200B";

      const fieldsetPlaceholder =
        isFieldsetFloating &&
        placeholder &&
        placeholder.trim() !== String(label ?? "").trim()
          ? placeholder
          : "";

      return (
        <div
          className={rootClassName}
          aria-invalid={fieldError ? "true" : undefined}
        >
          {renderIcon()}

          <input
            {...commonProps}
            placeholder={fieldsetPlaceholder}
            className={[
              "input",
              "input-fieldset-control",
              sizeClass[size],
              hasIcon ? "has-icon" : "",
              "text-sm",
            ]
              .filter(Boolean)
              .join(" ")}
          />

          <fieldset className="input-fieldset-outline" aria-hidden="true">
            <legend>
              <span>{legendLabel}</span>
            </legend>
          </fieldset>

          {label && (
            <label
              htmlFor={name}
              className={[
                "input-fieldset-label",
                isFieldsetFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
              {required && <span className="required"> *</span>}
            </label>
          )}

          {renderLength()}

          {/* FIELDSET error belongs to the fieldset wrapper. */}
          {fieldError && !hideError && <InputError error={fieldError} />}
        </div>
      );
    };

    const renderClassic = () => {
      const wrapperClassName = ["input-classic", fieldError ? "is-invalid" : ""]
        .filter(Boolean)
        .join(" ");

      const classicLabelClassName = [
        "input-classic-label",
        labelClass[size],
        isFloating ? "is-floating" : "",
      ]
        .filter(Boolean)
        .join(" ");

      return (
        <div
          className={wrapperClassName}
          aria-invalid={fieldError ? "true" : undefined}
        >
          {renderIcon()}

          <input {...commonProps} />

          {label && (
            <label htmlFor={name} className={classicLabelClassName}>
              {label}
              {required && <span className="required"> *</span>}
            </label>
          )}

          {renderLength()}
        </div>
      );
    };

    const renderControl = () => {
      const controls = {
        [InputVariant.NORMAL]: renderNormal,
        [InputVariant.FIELDSET]: renderFieldset,
        [InputVariant.CLASSIC]: renderClassic,
      };

      return controls[variant]();
    };

    return (
      <div className={["relative w-full", className].filter(Boolean).join(" ")}>
        {variant === InputVariant.NORMAL && label && (
          <label htmlFor={name} className="label">
            {label}
            {required && <span className="required"> *</span>}
          </label>
        )}

        {renderControl()}

        {/* Other variants retain their original error placement. */}
        {variant !== InputVariant.FIELDSET && fieldError && !hideError && (
          <InputError error={fieldError} />
        )}

        {!fieldError && suggest && <Suggest {...suggest} />}
      </div>
    );
  };

  if (name && control) {
    return (
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue ?? ""}
        render={({ field, fieldState }) =>
          renderInput(field as ControllerRenderProps<FieldValues, string>, fieldState)
        }
      />
    );
  }

  return renderInput();
};

export default Input;
