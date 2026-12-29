import { Input } from "@/ui/input";
import { PermissionItemProps } from "./type";
import { FieldValues } from "react-hook-form";

const PermissionItem = <T extends FieldValues>({ name, control, index }: PermissionItemProps<T>) => {
  return (
    <>
      <Input name={`${name}.${index}.name`} placeholder="Permission name" control={control} required />

      <Input name={`${name}.${index}.description`} placeholder="Description" control={control} className="w-full" />
    </>
  );
};

export default PermissionItem;
