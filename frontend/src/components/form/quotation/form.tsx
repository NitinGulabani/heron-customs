"use client";

import { useEffect, useMemo, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button, Icon } from "@/ui";

import { AddressInput, Calendar, Option, Select, Switch } from "@/ui/input";

import { FormAction } from "@/enums/module";

import { QuotationFormProps, QuotationFormType } from "./type";

import { useApi, useApiMutation, useModal, useRedirect } from "@/hooks";

import { createSchema, updateSchema } from "@/schema/quotation";

import { zodResolver } from "@hookform/resolvers/zod";

import { defaultQuotation } from "./default";

import QuotationItem from "./item";

import { SortableField, Upload } from "@/ui/dynamic";

import { UploadPurpose } from "@/enums/upload";

import { CustomerType } from "@/types/customer";
import { ItemType } from "@/types/item";

import { TextEditor } from "@/ui/editor";

import { useUser } from "@/stores/user";
import { CompanyTaxes } from "@/types/company";
import {
  QuotationItemsHeader,
  CustomerOption,
  CustomerValue,
} from "./template";
import { DocumentTemplate } from "@/components/template";
import { DEFAULT_ADDRESS } from "@/constants";
import { formatValues } from "./helper";
import CustomerInfo from "./info";
import QuotationSummary from "./summary";
import { formatAddress, toCustomerDocumentAddresses } from "@/lib/formatter";
import { UploadRef } from "@/ui/type";
import { CustomerFormModal, ItemFormModal } from "@/components/form";
const QuotationForm: React.FC<QuotationFormProps> = ({
  action = FormAction.CREATE,
  copy = false,
  data,
  close,
}) => {
  const { CREATE, UPDATE } = FormAction;
  const { user } = useUser();
  const { redirect } = useRedirect();

  const {
    open: openCustomerModal,
    close: closeCustomerModal,
    data: customerModal,
  } = useModal<{
    action: FormAction;
    customer?: CustomerType;
  }>();

  const {
    open: openItemModal,
    close: closeItemModal,
    data: itemModal,
  } = useModal<{
    action: FormAction;
  }>();

  /*
  |--------------------------------------------------------------------------
  | Schema
  |--------------------------------------------------------------------------
  */

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  /*
  |--------------------------------------------------------------------------
  | Endpoint
  |--------------------------------------------------------------------------
  | Copy keeps CREATE form/schema but posts to `quotation.copy` so completed
  | source uploads can be reused without create's UPLOADED-only checks.
  */

  const endpoint = {
    [CREATE]: copy ? "quotation.copy" : "quotation.create",
    [UPDATE]: "quotation.update",
  };

  /*
  |--------------------------------------------------------------------------
  | Upload Ref
  |--------------------------------------------------------------------------
  */
  const attachmentUploadRef = useRef<UploadRef>(null);
  const itemUploadRefs = useRef<Record<string, UploadRef | null>>({});

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */

  const values: QuotationFormType = formatValues(data);

  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    getValues,
  } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  /*
  |--------------------------------------------------------------------------
  | Api Mutation
  |--------------------------------------------------------------------------
  */
  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: () => {
      if (close) {
        close();
        return;
      }

      redirect("quotation");
    },
  });

  /*
  |--------------------------------------------------------------------------
  | Customer State
  |--------------------------------------------------------------------------
  */

  const customerId = useWatch({
    control,
    name: "customerId",
  });

  /*
  |--------------------------------------------------------------------------
  | Address State
  |--------------------------------------------------------------------------
  */

  const isShippingAddress = useWatch({
    control,
    name: "isShippingAddress",
  });

  /*
  |--------------------------------------------------------------------------
  | Calculation State
  |--------------------------------------------------------------------------
  */

  const mode = useWatch({
    control,
    name: "mode",
  });

  const items = useWatch({
    control,
    name: "items",
  });

  const discount = useWatch({
    control,
    name: "discount",
  });

  const taxValue = useWatch({
    control,
    name: "taxValue",
  });

  const isRoundOff = useWatch({
    control,
    name: "isRoundOff",
  });

  const totals = {
    items,
    mode,
    discount,
    taxValue,
  };

  /*
  |--------------------------------------------------------------------------
  | Customer
  |--------------------------------------------------------------------------
  */

  const customerQuery = useApi({
    endpoint: "customer.list",
    query: {
      limit: 10,
      isActive: true,
    },
  });

  const taxesQuery = useApi({
    endpoint: "company.taxes",
    params: {
      id: String(user?.companyId),
    },
  });

  const quotationSettingsQuery = useApi({
    endpoint: "userSetting.list",
    params: {
      type: "quotations",
    },
  });

  const taxesOptions = useMemo<Option[]>(() => {
    const taxes = taxesQuery.data ?? [];

    return taxes.map((tax: CompanyTaxes) => ({
      label: `${tax.name} (${tax.taxRate}%)`,
      value: tax.taxRate,
      data: tax,
    }));
  }, [taxesQuery.data]);

  const customerOptions = useMemo<Option[]>(() => {
    const customers = (customerQuery.data ?? []) as CustomerType[];

    return customers.map((customer) => ({
      label: customer.name,
      value: customer.id,
      data: customer,
    }));
  }, [customerQuery.data]);

  const selectedCustomer = useMemo(() => {
    return customerOptions.find(
      (option) => Number(option.value) === Number(customerId),
    )?.data as CustomerType | undefined;
  }, [customerOptions, customerId]);

  /*
  |--------------------------------------------------------------------------
  | Items
  |--------------------------------------------------------------------------
  */

  const itemQuery = useApi({
    endpoint: "item.list",

    query: {
      limit: 10,
      isActive: true,
    },
  });

  const itemOptions = useMemo<Option[]>(() => {
    return (itemQuery.data ?? []).map((item: ItemType) => ({
      label: item.name,
      value: item.id,
      data: item,
    }));
  }, [itemQuery.data]);

  /*
  |--------------------------------------------------------------------------
  | Item Upload Refs
  |--------------------------------------------------------------------------
  */
  const registerItemUploadRef = (name: string, ref: UploadRef | null) => {
    itemUploadRefs.current[name] = ref;
  };

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const submit = handleSubmit(async () => {
    await attachmentUploadRef.current?.upload();

    const itemUploadRefsList = Object.values(itemUploadRefs.current);

    await Promise.all(itemUploadRefsList.map((ref) => ref?.upload()));

    const values = getValues();

    const parsed = schema[action].parse({
      ...values,
      items: values.items?.map((item) => ({
        // Only update keeps line ids; create/copy always insert new rows.
        ...(action === UPDATE && item.id ? { id: Number(item.id) } : {}),
        itemId: item.itemId ? Number(item.itemId) : null,
        description: item.description ?? null,
        quantity: item.quantity,
        itemCost: {
          type: item.itemCost?.type,
          cost: item.itemCost?.cost ?? 0,
        },
        discount: item.discount,
        taxCode: item.taxCode ?? null,
        taxValue: item.taxValue ?? null,
        thumbnailUploadId: item.thumbnailUpload?.id
          ? Number(item.thumbnailUpload.id)
          : null,
      })),
    });

    const { attachmentUpload, isShippingAddress, discount, items, ...payload } =
      parsed;

    mutate({
      endpoint: endpoint[action],
      data: {
        ...payload,

        isShippingAddress,

        discountType: discount?.type ?? null,
        discountValue:
          discount?.amount !== null && discount?.amount !== undefined
            ? Number(discount.amount)
            : null,

        attachmentUploadId: attachmentUpload?.id
          ? Number(attachmentUpload.id)
          : null,

        items: items?.map((item) => ({
          itemId: item.itemId,
          description: item.description ?? null,
          quantity: item.quantity,
          itemCost: Number(item.itemCost?.cost ?? 0),
          itemCostType: item.itemCost?.type,
          discountType: item.discount?.type ?? null,
          discountValue:
            item.discount?.amount !== null &&
            item.discount?.amount !== undefined
              ? Number(item.discount.amount)
              : null,
          taxCode: item.taxCode ?? null,
          taxValue: item.taxValue ?? null,
          thumbnailUploadId: item.thumbnailUploadId ?? null,
          ...(action === UPDATE && "id" in item && item.id
            ? { id: Number(item.id) }
            : {}),
        })),
      },

      ...(action === UPDATE
        ? {
            params: {
              id: String(data?.id),
            },
          }
        : {}),
    });
  });

  /*
  |--------------------------------------------------------------------------
  | Debugging
  |--------------------------------------------------------------------------
  */
  console.log("errors", errors);
  console.log("values", getValues());

  /*
  |--------------------------------------------------------------------------
  | Same Billing Address
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!selectedCustomer) {
      return;
    }

    const addresses = toCustomerDocumentAddresses(selectedCustomer);

    if (addresses.billingAddress) {
      setValue("billingAddress", addresses.billingAddress);
    }

    setValue("isShippingAddress", addresses.isShippingAddress);
    setValue(
      "shippingAddress",
      addresses.shippingAddress ?? DEFAULT_ADDRESS,
    );
  }, [selectedCustomer, setValue]);

  useEffect(() => {
    const billingAddress = getValues("billingAddress");

    if (isShippingAddress) {
      setValue("shippingAddress", {
        ...(formatAddress(billingAddress) ?? DEFAULT_ADDRESS),
      });
      return;
    }

    const customerShipping = formatAddress(selectedCustomer?.shippingAddress);

    if (
      customerShipping &&
      !toCustomerDocumentAddresses(selectedCustomer).isShippingAddress
    ) {
      setValue("shippingAddress", customerShipping);
      return;
    }

    setValue("shippingAddress", DEFAULT_ADDRESS);
  }, [isShippingAddress, selectedCustomer, setValue, getValues]);

  useEffect(() => {
    if (action !== CREATE) return;

    const termsConditions = quotationSettingsQuery.data?.termsConditions;

    if (!termsConditions) return;

    setValue("termsConditions", termsConditions);
  }, [action, quotationSettingsQuery.data?.termsConditions, setValue]);
  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <>
      <form onSubmit={submit} className="flex w-full flex-col gap-7 p-2">
        {/* ------------------------------------------------------------------ */}
        {/* Customer                                                           */}
        {/* ------------------------------------------------------------------ */}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            name="customerId"
            label="Customer"
            placeholder="Select customer"
            control={control}
            options={customerOptions}
            searchable
            autoSelect
            addable
            addIconProps={{
              onClick: () => openCustomerModal({ action: CREATE }),
            }}
            required
            renderOption={(option) => (
              <CustomerOption customer={option?.data} />
            )}
            renderValue={(option) => <CustomerValue customer={option?.data} />}
          />

          <Calendar
            name="quotationDate"
            label="Quotation Date"
            placeholder="Select quotation date"
            control={control}
            required
          />
        </div>

        <CustomerInfo customer={selectedCustomer} />

        {/* ------------------------------------------------------------------ */}
        {/* Attachment                                                         */}
        {/* ------------------------------------------------------------------ */}

        <Upload
          name="attachmentUpload"
          control={control}
          target={UploadPurpose.QUOTATION_ATTACHMENT}
          template={DocumentTemplate}
          ref={attachmentUploadRef}
        />

        {/* ------------------------------------------------------------------ */}
        {/* Items                                                              */}
        {/* ------------------------------------------------------------------ */}

        <SortableField
          name="items"
          label="Items"
          header={({ label, addable, count, onAdd }) => (
            <QuotationItemsHeader
              control={control}
              modeName="mode"
              addable={addable}
              onAdd={onAdd}
              taxOptions={taxesOptions}
              label={label}
            />
          )}
          control={control}
          schema={defaultQuotation.items[0]}
          dragPosition="start"
          deletePosition="end"
          render={({ name, index, control }) => (
            <QuotationItem
              name={name}
              index={index}
              getValues={getValues}
              control={control}
              items={itemOptions}
              taxOptions={taxesOptions}
              reset={reset}
              onAddItem={() => openItemModal({ action: CREATE })}
              onUploadRef={(ref) => registerItemUploadRef(name, ref)}
            />
          )}
        />

        {/* ------------------------------------------------------------------ */}
        {/* Subtotal                                                           */}
        {/* ------------------------------------------------------------------ */}
        <QuotationSummary
          data={totals}
          roundOff={Boolean(isRoundOff)}
          control={control}
        />
        {/* ------------------------------------------------------------------ */}
        {/* Addresses                                                          */}
        {/* ------------------------------------------------------------------ */}

        <div className="space-y-3">
          <div
            className={`grid grid-cols-1 gap-4 ${
              isShippingAddress ? "" : "md:grid-cols-2"
            }`}
          >
            <AddressInput
              name="billingAddress"
              control={control}
              label="Billing Address"
            />

            {!isShippingAddress && (
              <AddressInput
                name="shippingAddress"
                control={control}
                label="Shipping Address"
              />
            )}
          </div>

          <div className="flex justify-end">
            <Switch
              name="isShippingAddress"
              control={control}
              label="Same as Billing Address"
            />
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Notes                                                              */}
        {/* ------------------------------------------------------------------ */}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextEditor
            name="termsConditions"
            label="Terms & Conditions"
            placeholder="Terms and conditions"
            control={control}
            length={500}
          />

          <TextEditor
            name="notes"
            label="Notes"
            placeholder="Quotation notes"
            control={control}
            length={1000}
          />
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Footer                                                             */}
        {/* ------------------------------------------------------------------ */}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            icon="undo"
            label="Reset"
            onClick={() => reset(values)}
          />

          <Button
            type="submit"
            icon="save"
            label="Save"
            loading={isSubmitting || isPending}
          />
        </div>
      </form>

      <CustomerFormModal
        open={customerModal !== null}
        action={customerModal?.action ?? CREATE}
        data={customerModal?.customer}
        close={closeCustomerModal}
      />

      <ItemFormModal
        open={itemModal !== null}
        action={itemModal?.action ?? CREATE}
        close={closeItemModal}
        fullscreen
      />
    </>
  );
};

export default QuotationForm;
