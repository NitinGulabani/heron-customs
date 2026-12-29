import { Icon } from "@/ui";
import { CustomerInfoProps } from "./type";
import { IconKey } from "@/ui/icon/type";

const CustomerInfo = ({ customer }: CustomerInfoProps) => {
  if (!customer) return null;

  const fields: { icon: IconKey; value: any }[] = [
    {
      icon: "user",
      value: customer.name,
    },
    {
      icon: "company",
      value: customer.companyName,
    },
    {
      icon: "file",
      value: customer.businessNumber,
    },
    {
      icon: "phone",
      value: customer.phone,
    },
    {
      icon: "mail",
      value: customer.email,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 rounded-md bg-secondary p-4 text-white md:grid-cols-3 lg:grid-cols-5 bg-primary-foreground text-white dark:bg-primary dark:text-background">
      {fields.map((field) => (
        <div key={field.icon} className="flex min-w-0 items-center gap-2">
          <Icon icon={field.icon} className="shrink-0 text-base opacity-70" />

          <span className="truncate text-sm font-medium">
            {field.value || "N/A"}
          </span>
        </div>
      ))}
    </div>
  );
};

export default CustomerInfo;
