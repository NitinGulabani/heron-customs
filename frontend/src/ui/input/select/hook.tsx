import { useCallback, useEffect, useMemo, useState, KeyboardEvent } from "react";

import { UseClickOutsideProps, UseSelectProps, SelectOption } from "./type";

const useSelect = <T = string | number,>({
  value,
  options,
  searchable = false,
  autoSelect = false,
  multiple = false,
  onChange,
}: UseSelectProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const selectedValues = useMemo(() => {
    if (multiple) {
      return Array.isArray(value) ? value : [];
    }

    return value !== null && value !== undefined && value !== "" ? [value] : [];
  }, [multiple, value]);

  const selectedOption = useMemo(() => {
    if (multiple) {
      return null;
    }

    return options.find((option) => option.value === value) ?? null;
  }, [multiple, options, value]);

  const selectedOptions = useMemo(() => {
    if (!multiple) {
      return selectedOption ? [selectedOption] : [];
    }

    return options.filter((option) => (selectedValues as T[]).includes(option.value));
  }, [multiple, options, selectedOption, selectedValues]);

  const filteredOptions = useMemo(() => {
    if (!searchable || !search.trim()) {
      return options;
    }

    const keyword = search.toLowerCase();

    return options.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [options, search, searchable]);

  useEffect(() => {
    if (!autoSelect || multiple) {
      return;
    }

    if (options.length !== 1) {
      return;
    }

    if (value === options[0].value) {
      return;
    }

    onChange?.(options[0].value);
  }, [autoSelect, multiple, options, value, onChange]);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setSearch("");
    setHighlightedIndex(0);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);

    if (isOpen) {
      setSearch("");
      setHighlightedIndex(0);
    }
  }, [isOpen]);

  const select = useCallback(
    (option: SelectOption<T>) => {
      if (multiple) {
        const currentValues = Array.isArray(value) ? value : [];
        const isSelected = currentValues.includes(option.value);
        const nextValues = isSelected ? currentValues.filter((item) => item !== option.value) : [...currentValues, option.value];

        onChange?.(nextValues);
        return;
      }

      onChange?.(option.value);
      close();
    },
    [close, multiple, onChange, value],
  );

  const removeValue = useCallback(
    (optionValue: T) => {
      if (!multiple) {
        onChange?.(null);
        return;
      }

      const currentValues = Array.isArray(value) ? value : [];
      onChange?.(currentValues.filter((item) => item !== optionValue));
    },
    [multiple, onChange, value],
  );

  const clear = useCallback(() => {
    onChange?.(multiple ? [] : null);
    close();
  }, [close, multiple, onChange]);

  const moveNext = useCallback(() => {
    if (!filteredOptions.length) return;

    setHighlightedIndex((prev) => (prev >= filteredOptions.length - 1 ? 0 : prev + 1));
  }, [filteredOptions]);

  const movePrevious = useCallback(() => {
    if (!filteredOptions.length) return;

    setHighlightedIndex((prev) => (prev <= 0 ? filteredOptions.length - 1 : prev - 1));
  }, [filteredOptions]);

  const highlightFirst = useCallback(() => {
    setHighlightedIndex(0);
  }, []);

  const highlightLast = useCallback(() => {
    if (!filteredOptions.length) return;

    setHighlightedIndex(filteredOptions.length - 1);
  }, [filteredOptions]);

  const selectHighlighted = useCallback(() => {
    const option = filteredOptions[highlightedIndex];

    if (!option || option.disabled) return;

    select(option);
  }, [filteredOptions, highlightedIndex, select]);

  const keyboardMap: Record<string, (event: KeyboardEvent<HTMLElement>) => void> = {
    ArrowDown: (event) => {
      event.preventDefault();

      if (!isOpen) {
        open();
        return;
      }

      moveNext();
    },

    ArrowUp: (event) => {
      event.preventDefault();

      if (!isOpen) {
        open();
        return;
      }

      movePrevious();
    },

    Enter: (event) => {
      event.preventDefault();

      if (!isOpen) {
        open();
        return;
      }

      selectHighlighted();
    },

    Escape: () => {
      close();
    },

    Tab: () => {
      close();
    },

    Home: (event) => {
      event.preventDefault();

      highlightFirst();
    },

    End: (event) => {
      event.preventDefault();

      highlightLast();
    },
  };

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      keyboardMap[event.key]?.(event);
    },
    [keyboardMap],
  );

  const isSelected = useCallback(
    (option: SelectOption<T>) => {
      if (multiple) {
        return (selectedValues as T[]).includes(option.value);
      }

      return selectedOption?.value === option.value;
    },
    [multiple, selectedOption, selectedValues],
  );

  return {
    state: {
      isOpen,
      search,
      highlightedIndex,
    },

    data: {
      selectedOption,
      selectedOptions,
      filteredOptions,
    },

    actions: {
      open,
      close,
      toggle,
      selectOption: select,
      removeValue,
      clear,
      search: setSearch,
      setHighlightedIndex,
      moveNext,
      movePrevious,
      highlightFirst,
      highlightLast,
      selectHighlighted,
      onKeyDown,
      isSelected,
    },
  };
};

const useClickOutside = <T extends HTMLElement = HTMLElement>({ ref, enabled = true, onOutsideClick }: UseClickOutsideProps<T>) => {
  useEffect(() => {
    if (!enabled) return;

    const handler = (event: MouseEvent | TouchEvent) => {
      const element = ref.current;

      if (!element) return;

      if (element.contains(event.target as Node)) return;

      onOutsideClick(event);
    };

    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [enabled, ref, onOutsideClick]);
};

export { useClickOutside, useSelect };
