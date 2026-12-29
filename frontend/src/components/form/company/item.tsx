import { Input, Switch } from "@/ui/input";
import { FieldValues } from "react-hook-form";
import { CompanyTaxItemProps } from "./type";
import { InputVariant } from "@/ui/input/base";

const CompanyTaxItem = <T extends FieldValues>({
  name,
  index,
  control,
}: CompanyTaxItemProps<T>) => {
  return (
    <>
      <td>
        <Input
          name={`${name}.${index}.name`}
          placeholder="Name"
          control={control}
          variant={InputVariant.NORMAL}
          required
        />
      </td>

      <td>
        <Input
          name={`${name}.${index}.taxRate`}
          placeholder="Rate"
          type="number"
          control={control}
          variant={InputVariant.NORMAL}
          required
        />
      </td>
    </>
  );
};

export default CompanyTaxItem;
