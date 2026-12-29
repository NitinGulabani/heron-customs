const TextLength = ({
  value,
  limit = 500,
  vertical = "bottom",
  horizontal = "right",
  center = false,
}: {
  value: string | null;
  limit?: number;
  vertical?: "top" | "bottom" | "center";
  horizontal?: "left" | "center" | "right";
  center?: boolean;
}) => {
  const length = value ? value.length : 0;

  const verticalMap = {
    top: "top-2",
    bottom: "bottom-2",
    center: "top-1/2 -translate-y-1/2",
  };

  const horizontalMap = {
    left: "left-2",
    right: "right-2",
    center: "left-1/2 -translate-x-1/2",
  };

  const positionClass = center ? "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" : `${verticalMap[vertical]} ${horizontalMap[horizontal]}`;

  return (
    <div
      className={`
    text-length
    absolute
    z-10
    ${length > limit ? "error" : ""}
    ${positionClass}
  `}
    >
      {length}/{limit}
    </div>
  );
};

export { TextLength };
