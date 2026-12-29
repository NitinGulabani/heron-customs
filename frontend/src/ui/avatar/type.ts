type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

type AvatarProps = {
  src?: string;
  alt?: string;
  name?: string; // used for initials fallback
  size?: AvatarSize;
  rounded?: boolean;
  className?: string;
  onClick?: () => void;
  title?: string;
};

export type { AvatarSize, AvatarProps };
