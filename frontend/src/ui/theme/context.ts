import { createContext } from "react";
import { ThemeApi } from "./type";

const ThemeContext = createContext<ThemeApi | null>(null);

export default ThemeContext;
