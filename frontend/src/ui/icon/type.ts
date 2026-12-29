import { IconProps as IconifyProps } from "@iconify/react";
import icons from "./icons";
import {
  visibility,
  sidebar,
  folder,
  direction,
  brand,
  contact,
} from "./collection";

type IconKey = keyof typeof icons;

type IconProps = Omit<IconifyProps, "icon"> & {
  icon: IconKey;
  title?: string;
  size?: number | string;
};

type VisibilityKey = keyof typeof visibility;
type VisibilityValue = (typeof visibility)[VisibilityKey];

type SidebarKey = keyof typeof sidebar;
type SidebarValue = (typeof sidebar)[SidebarKey];

type FolderKey = keyof typeof folder;
type FolderValue = (typeof folder)[FolderKey];

type DirectionKey = keyof typeof direction;
type DirectionValue = (typeof direction)[DirectionKey];

type BrandKey = keyof typeof brand;
type BrandValue = (typeof brand)[BrandKey];

type ContactKey = keyof typeof contact;
type ContactValue = (typeof contact)[ContactKey];

export type {
  IconProps,
  IconKey,
  VisibilityKey,
  VisibilityValue,
  SidebarKey,
  SidebarValue,
  FolderKey,
  FolderValue,
  DirectionKey,
  DirectionValue,
  BrandKey,
  BrandValue,
  ContactKey,
  ContactValue,
};
