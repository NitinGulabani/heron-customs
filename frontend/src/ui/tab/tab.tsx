"use client";

import { useState } from "react";
import { LayoutProps, TabProps } from "./type";
import { TabContext } from "./context";
import { List } from "./list";
import { Trigger } from "./trigger";
import { Panel, Panels } from "./panel";
import { useTheme } from "../theme";

const TabRoot = ({ value: controlledValue, defaultValue, onValueChange, children, className = "w-full" }: TabProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue);

  const isControlled = controlledValue !== undefined;

  const value = isControlled ? controlledValue : internalValue;

  const setValue = (val: string) => {
    if (!isControlled) {
      setInternalValue(val);
    }
    onValueChange?.(val);
  };

  return (
    <TabContext.Provider value={{ value, setValue }}>
      <div className={className}>{children}</div>
    </TabContext.Provider>
  );
};

/* ===================== LAYOUT ===================== */
const Layout = ({ children, className, title, description }: LayoutProps) => {
  const { tab } = useTheme();

  return (
    <div
      className={`
				${tab.className}
				${className}
			`}
    >
      {title && <h3 className={`text-sm font-semibold mb-1 ${tab.titleClassName}`}>{title}</h3>}

      {description && <p className={`text-xs mb-4 ${tab.descriptionClassName}`}>{description}</p>}

      <div className="space-y-4">{children}</div>
    </div>
  );
};

/* ===================== EXPORT ===================== */

const Tab = Object.assign(TabRoot, {
  List,
  Trigger,
  Panels,
  Panel,
  Layout,
});

export default Tab;
