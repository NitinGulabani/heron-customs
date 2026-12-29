import { Outlet, useNavigate } from "react-router-dom";

import { images } from "@/assets/media";

import { Image } from "@/ui/image";
import { IconButton } from "@/ui/button";
import { useTheme } from "@/ui";

const AuthLayout = () => {
  const navigate = useNavigate();
  const { mode, toggleMode } = useTheme();

  return (
    <main className="h-screen bg-background font-primary text-foreground">
      <div className="grid h-screen lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <Image
            src={images.auth[mode]}
            alt="Heron Customs"
            className="h-full w-full object-cover"
            fullWidth
          />
        </div>

        <div className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-5">
          <div className="flex items-center justify-between">
            <IconButton
              icon="arrowLeft"
              title="Back"
              onClick={() => navigate(-1)}
            />

            <IconButton
              icon={mode === "dark" ? "sun" : "moon"}
              title={mode === "dark" ? "Light theme" : "Dark theme"}
              onClick={toggleMode}
            />
          </div>

          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-md">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;
