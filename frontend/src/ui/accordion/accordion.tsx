"use client";

import { Children, cloneElement, isValidElement, useCallback, useEffect, useMemo, useState } from "react";

import { AccordionBehavior } from "./enum";
import { AccordionItemProps, AccordionProps } from "./type";
import { defaultAccordionProps } from "./constant";

const Accordion: React.FC<AccordionProps> = ({ children, defaultOpen, behavior, className = "", onChange }) => {
  const resolvedBehavior = behavior ?? defaultAccordionProps.behavior;

  /**
   * Collect all AccordionItem ids
   */
  const ids = useMemo<(string | number)[]>(() => {
    return Children.toArray(children)
      .filter(isValidElement<AccordionItemProps>)
      .map((child) => child.props.id);
  }, [children]);

  /**
   * Remove invalid ids
   */
  const normalizeIds = useCallback((values: (string | number)[]) => values.filter((id) => ids.includes(id)), [ids]);

  /**
   * Initial state
   */
  const initial = useMemo<(string | number)[]>(() => {
    if (resolvedBehavior === AccordionBehavior.EXPANDED) {
      return ids;
    }

    if (defaultOpen === undefined) {
      return resolvedBehavior === AccordionBehavior.REQUIRED && ids.length ? [ids[0]] : [];
    }

    const normalized = normalizeIds(Array.isArray(defaultOpen) ? defaultOpen : [defaultOpen]);

    if (resolvedBehavior === AccordionBehavior.REQUIRED) {
      return normalized.length ? [normalized[0]] : ids.length ? [ids[0]] : [];
    }

    if (resolvedBehavior === AccordionBehavior.DEFAULT) {
      return normalized.length ? [normalized[0]] : [];
    }

    return normalized;
  }, [defaultOpen, ids, normalizeIds, resolvedBehavior]);

  const [opened, setOpened] = useState<(string | number)[]>(initial);

  /**
   * Sync if props change
   */
  useEffect(() => {
    setOpened(initial);
  }, [initial]);

  /**
   * Toggle strategies
   */
  const behaviorMap = useMemo(
    () => ({
      [AccordionBehavior.DEFAULT]: (id: string | number) => (opened.includes(id) ? [] : [id]),

      [AccordionBehavior.REQUIRED]: (id: string | number) => {
        if (opened.includes(id)) return null;

        return [id];
      },

      [AccordionBehavior.MULTIPLE]: (id: string | number) => (opened.includes(id) ? opened.filter((item) => item !== id) : [...opened, id]),

      [AccordionBehavior.EXPANDED]: () => ids,
    }),
    [opened, ids],
  );

  /**
   * Toggle handler
   */
  const toggle = useCallback(
    (id: string | number) => {
      const next = behaviorMap[resolvedBehavior](id);

      if (!next) return;

      setOpened(next);

      onChange?.(next);
    },
    [behaviorMap, resolvedBehavior, onChange],
  );

  return (
    <div className={`accordion ${className}`}>
      {Children.map(children, (child) => {
        if (!isValidElement<AccordionItemProps>(child)) return child;

        const active = resolvedBehavior === AccordionBehavior.EXPANDED || opened.includes(child.props.id);

        return cloneElement(child, {
          active,
          open: active,
          onToggle: () => toggle(child.props.id),
        });
      })}
    </div>
  );
};

export default Accordion;
