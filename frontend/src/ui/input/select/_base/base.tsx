"use client";

import { useEffect, useRef } from "react";
import { Icon, IconKey } from "../../../icon";
import { IconButton } from "../../../button";

import { InputError } from "../../error";
import { useSelect, useClickOutside } from "../hook";

import { defaultSelectProps } from "../constant";
import { SelectBaseProps } from "../type";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "../../../theme";
import { InputVariant } from "../../base/enum";

const SelectBase = <T extends string | number = string>({
  value,
  onChange,
  options,
  label,
  placeholder,
  helperText,
  required,
  disabled,
  loading,
  searchable,
  clearable,
  addable,
  addIconProps,
  autoSelect,
  multiple,
  renderOption,
  renderValue,
  classNames,
  className,
  error,
  name,
  variant = InputVariant.FIELDSET,
}: SelectBaseProps<T>) => {
  const { select: selectTheme } = useTheme();
  const props = {
    ...defaultSelectProps,
    searchable,
    clearable,
    addable,
    autoSelect,
    disabled,
    loading,
    placeholder,
    multiple,
  };

  const mergedClassNames = {
    ...classNames,
    root: classNames?.root ?? className,
  };

  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const select = useSelect({
    value,
    options,
    searchable: props.searchable,
    autoSelect: props.autoSelect,
    multiple: props.multiple,
    onChange,
  });

  useClickOutside({
    ref,
    enabled: select.state.isOpen,
    onOutsideClick: select.actions.close,
  });

  useEffect(() => {
    if (!select.state.isOpen || !props.searchable) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      searchRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [props.searchable, select.state.isOpen]);

  const hasValue = props.multiple
    ? select.data.selectedOptions.length > 0
    : Boolean(select.data.selectedOption);

  // CLASSIC / FIELDSET: open counts as focused; selected value keeps label floated
  const isFloating =
    (variant === InputVariant.CLASSIC ||
      variant === InputVariant.FIELDSET) &&
    (select.state.isOpen || hasValue);

  const hideEmptyPlaceholder =
    (variant === InputVariant.CLASSIC ||
      variant === InputVariant.FIELDSET) &&
    !isFloating;

  const renderTriggerValue = () => {
    if (props.multiple) {
      if (!select.data.selectedOptions.length) {
        if (hideEmptyPlaceholder) {
          return null;
        }

        return <span className="select-placeholder">{props.placeholder}</span>;
      }

      return (
        <div className="flex flex-wrap items-center gap-1">
          {select.data.selectedOptions.map((option) => (
            <span key={String(option.value)} className="select-chip">
              <span>{option.label}</span>
              <button
                type="button"
                className="select-chip-remove"
                onClick={(event) => {
                  event.stopPropagation();
                  select.actions.removeValue(option.value);
                }}
              >
                <Icon icon="close" className="text-sm" />
              </button>
            </span>
          ))}
        </div>
      );
    }

    // FIELDSET/CLASSIC: same empty-hide as the default path. Custom templates
    // (Customer/Item) otherwise keep rendering “Select …” under the resting label.
    if (renderValue) {
      if (!hasValue && hideEmptyPlaceholder) {
        return null;
      }

      return renderValue(select.data.selectedOption ?? undefined);
    }

    if (!select.data.selectedOption) {
      if (hideEmptyPlaceholder) {
        return null;
      }

      return <span className="select-placeholder">{props.placeholder}</span>;
    }

    return (
      <span className="select-value">{select.data.selectedOption.label}</span>
    );
  };

  const renderRequired = () =>
    required ? <span className="required"> *</span> : null;

  const renderNormalLabel = () => {
    if (!label || variant !== InputVariant.NORMAL) {
      return null;
    }

    return (
      <label
        htmlFor={name || undefined}
        className={`select-label ${mergedClassNames?.label ?? ""}`}
      >
        {label}
        {renderRequired()}
      </label>
    );
  };

  const triggerClassName = [
    "select-trigger",
    selectTheme.className,
    mergedClassNames?.trigger ?? "",
    variant === InputVariant.FIELDSET ? "select-fieldset-trigger" : "",
    variant === InputVariant.CLASSIC ? "select-classic-trigger" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const renderTrigger = () => (
    <button
      type="button"
      role="combobox"
      name={name || undefined}
      id={name || undefined}
      data-field-name={name || undefined}
      aria-haspopup="listbox"
      aria-expanded={select.state.isOpen}
      aria-controls="select-options"
      aria-disabled={props.disabled}
      aria-invalid={Boolean(error) || undefined}
      disabled={props.disabled}
      onClick={select.actions.toggle}
      onKeyDown={select.actions.onKeyDown}
      className={triggerClassName}
    >
      <div className="flex h-full flex-1 items-center gap-2 overflow-hidden">
        {renderTriggerValue()}
      </div>

      {props.clearable && !props.disabled && select.data.selectedOption && (
        <button
          type="button"
          className="select-chip-remove"
          aria-label="Clear selection"
          onMouseDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            select.actions.clear();
          }}
        >
          <Icon icon="close" className="text-sm" />
        </button>
      )}

      <Icon
        icon="chevronDown"
        className={`select-arrow ${mergedClassNames?.arrow ?? ""} ${select.state.isOpen ? "rotate-180" : ""}`}
      />
    </button>
  );

  const renderAdd = () => {
    if (!props.addable) {
      return null;
    }

    return (
      <IconButton
        type="button"
        icon="add"
        title="Add"
        size="md"
        {...addIconProps}
        className={["select-add", addIconProps?.className]
          .filter(Boolean)
          .join(" ")}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          addIconProps?.onClick?.(event);
        }}
      />
    );
  };

  const renderControl = () => {
    const controlClassName = ["select-control", props.addable ? "has-add" : ""]
      .filter(Boolean)
      .join(" ");

    if (variant === InputVariant.FIELDSET) {
      const legendLabel = label
        ? `${label}${required ? " *" : ""}`
        : "\u200B";

      return (
        <div
          className={[
            "select-fieldset",
            props.disabled ? "is-disabled" : "",
            error ? "is-invalid" : "",
            isFloating ? "is-floating" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={error ? "true" : undefined}
        >
          <div className={controlClassName}>
            {renderTrigger()}
            {renderAdd()}
          </div>

          <fieldset className="select-fieldset-outline" aria-hidden="true">
            <legend>
              <span>{legendLabel}</span>
            </legend>
          </fieldset>

          {label && (
            <label
              htmlFor={name || undefined}
              className={[
                "select-fieldset-label",
                isFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
              {renderRequired()}
            </label>
          )}
        </div>
      );
    }

    if (variant === InputVariant.CLASSIC) {
      return (
        <div
          className={[
            "input-classic",
            "select-classic",
            error ? "is-invalid" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={error ? "true" : undefined}
        >
          <div className={controlClassName}>
            {renderTrigger()}
            {renderAdd()}

            {label && (
              <label
                htmlFor={name || undefined}
                className={[
                  "input-classic-label",
                  isFloating ? "is-floating" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {label}
                {renderRequired()}
              </label>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className={controlClassName}>
        {renderTrigger()}
        {renderAdd()}
      </div>
    );
  };

  return (
    <div
      ref={ref}
      className={`select ${select.state.isOpen ? "select-open" : ""} ${mergedClassNames?.root ?? ""}`}
      data-field-name={name || undefined}
    >
      {renderNormalLabel()}

      {renderControl()}

      <AnimatePresence>
        {select.state.isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              y: -8,
              scale: 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: -8,
              scale: 0.98,
            }}
            transition={{
              duration: 0.18,
            }}
            className={`select-dropdown ${mergedClassNames?.menu ?? ""}`}
          >
            {props.searchable && (
              <div className="select-search">
                <input
                  ref={searchRef}
                  type="text"
                  value={select.state.search}
                  placeholder="Search..."
                  onChange={(e) => select.actions.search(e.target.value)}
                  className={`select-search-input ${mergedClassNames?.search ?? ""}`}
                />
              </div>
            )}

            {props.loading ? (
              <div className="select-loading">Loading...</div>
            ) : select.data.filteredOptions.length === 0 ? (
              <div className="select-empty">No options found.</div>
            ) : (
              <ul id="select-options" role="listbox" className="select-options">
                {select.data.filteredOptions.map((option, index) => {
                  const selected = select.actions.isSelected(option);
                  const highlighted = index === select.state.highlightedIndex;

                  return (
                    <li
                      key={String(option.value)}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={option.disabled}
                      onClick={() => {
                        if (!option.disabled) {
                          select.actions.selectOption(option);
                        }
                      }}
                      className={`
                                    select-option
                                    ${selected ? "select-option-selected" : ""}
                                    ${option.disabled ? "select-option-disabled" : ""}
                                    ${mergedClassNames?.option ?? ""}
                                `}
                    >
                      {renderOption ? (
                        renderOption(option)
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            {option.icon && (
                              <Icon
                                icon={option.icon as IconKey}
                                className="text-lg"
                              />
                            )}

                            <div className="flex flex-col">
                              <span>{option.label}</span>

                              {option.description && (
                                <small className="opacity-70">
                                  {option.description}
                                </small>
                              )}
                            </div>
                          </div>

                          {selected && (
                            <Icon
                              icon="check"
                              className="text-primary text-lg"
                            />
                          )}
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!error && helperText && (
        <p className={`select-helper ${mergedClassNames?.helper ?? ""}`}>
          {helperText}
        </p>
      )}

      {error && <InputError error={error} />}
    </div>
  );
};

export default SelectBase;
