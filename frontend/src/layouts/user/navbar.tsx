import { Avatar } from "@/ui/avatar";
import { IconButton } from "@/ui/button";
import { Dropdown } from "@/ui/dropdown";
import { useTheme } from "@/ui/theme";
import { useUser } from "@/stores/user";
import { BranchSwitch, CompanySwitch } from "./switch";

const Navbar = ({
  sidebar,
  isMobile,
  onToggle,
  onLogout,
}: {
  sidebar: boolean;
  isMobile: boolean;
  onToggle: () => void;
  onLogout: () => void;
}) => {
  const { user } = useUser();
  const { mode, toggleMode, icons } = useTheme();

  const dropdownItems = [
    {
      label: "Logout",
      icon: "logout" as const,
      danger: true,
      onClick: onLogout,
    },
  ];

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-3 text-foreground md:px-5">
      <IconButton
        icon={sidebar && !isMobile ? "sidebarClose" : "sidebarOpen"}
        title={sidebar ? "Collapse sidebar" : "Expand sidebar"}
        onClick={onToggle}
      />

      <div className="flex w-fit items-center  gap-2 md:gap-3">
        <CompanySwitch />
        <BranchSwitch />

        <IconButton
          icon={mode === "dark" ? icons.mode.light : icons.mode.dark}
          title={mode === "dark" ? "Light theme" : "Dark theme"}
          onClick={toggleMode}
        />

        <IconButton icon="bell" title="Notifications" />

        <Dropdown items={dropdownItems}>
          <button type="button" className="flex items-center">
            <Avatar
              name={user?.name}
              src={user?.avatar?.url ?? user?.avatar}
              size="sm"
            />
          </button>
        </Dropdown>
      </div>
    </header>
  );
};

export default Navbar;
