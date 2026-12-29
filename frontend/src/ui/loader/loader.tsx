"use client";

import Logo from "@/assets/svg/logo/sun_it_round_logo_white.svg";

import { useTheme } from "../theme";
import { LoaderVariant } from "./enum";
import type { LoaderProps } from "./type";

const Loader = ({ variant = LoaderVariant.PAGE, className = "", size }: LoaderProps) => {
  const { loader } = useTheme();

  const isPage = variant === LoaderVariant.PAGE;

  const loaderClassName = ["ui-loader", `ui-loader-${variant}`, loader.className, className].filter(Boolean).join(" ");

  const loaderSize = size ?? (isPage ? 48 : 18);

  const renderLoader = () => {
    const loaders = {
      [LoaderVariant.PAGE]: () => (
        <div className={loaderClassName}>
          <Logo width={loaderSize} height={loaderSize} aria-hidden />
        </div>
      ),

      [LoaderVariant.ICON]: () => <Logo width={loaderSize} height={loaderSize} className={loaderClassName} aria-hidden />,
    };

    return loaders[variant]();
  };

  return renderLoader();
};

export default Loader;
