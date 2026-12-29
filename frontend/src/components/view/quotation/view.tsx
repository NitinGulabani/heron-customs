"use client";

import { DiscountType } from "@/enums/payment";
import { useApiMutation, useRedirect } from "@/hooks";
import { PrintPreview, useDocumentAction } from "@/components/toolkit";

import { AddressInformation } from "./address";
import { AttachmentInformation } from "./attachment";
import { CustomerInformation } from "./customer";
import { GeneralInformation } from "./general";
import { ItemInformation } from "./item";
import { CommentInformation } from "./comment";
import { NotesInformation } from "./note";
import { QuotationOverview } from "./overview";
import { TermsInformation } from "./term";
import { QuotationDetailProps } from "./type";

const QuotationDetail = ({ data }: QuotationDetailProps) => {
  const { redirect } = useRedirect();
  const { mutate: send, isPending: whatsappLoading } = useApiMutation();
  const { mutate: convert, isPending: convertLoading } = useApiMutation({
    success: () => redirect("quotation.list"),
  });

  const {
    id,
    quotationNumber,
    quotationDate,
    companyName,
    mode,
    discountType,
    discountValue,
    taxCode,
    taxValue,
    customer,
    attachmentUpload,
    items = [],
    billingAddress,
    shippingAddress,
    isShippingAddress,
    termsConditions,
    notes,
  } = data;

  const { preview, closePreview, previewUrl, open, isLoading: printLoading } =
    useDocumentAction("quotation", id);

  const totals = {
    items: items.map((item) => ({
      quantity: item.quantity,
      cost: item.itemCost,
      taxValue: item.taxValue,
      discountType: item.discountType,
      discountValue: item.discountValue,
    })),
    mode,
    discountType,
    discountValue,
    taxValue,
  };

  return (
    <div className="w-full space-y-4">
      <QuotationOverview
        quotationNumber={quotationNumber}
        quotationDate={quotationDate}
        lastUpdated={data.updatedAt}
        mode={mode}
        quotationId={id}
        onEdit={() => redirect("quotation.update", { id })}
        onCopy={() => redirect("quotation.copy", { id })}
        onConvertToInvoice={() =>
          convert({
            endpoint: "quotation.convert",
            params: {
              id: String(id),
            },
          })
        }
        convertLoading={convertLoading}
        onWhatsapp={() =>
          send({
            endpoint: "quotation.send",
            params: {
              id: String(id),
            },
          })
        }
        whatsappLoading={whatsappLoading}
        onPrint={() => preview()}
        printLoading={printLoading}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <GeneralInformation
          quotationNumber={quotationNumber}
          quotationDate={quotationDate}
          mode={mode}
          discountType={discountType}
          discountValue={discountValue}
          taxCode={taxCode}
          taxValue={taxValue}
        />

        <CustomerInformation
          name={customer?.name}
          companyName={customer?.companyName || companyName || null}
          phone={customer?.phone}
          email={customer?.email}
          businessNumber={customer?.businessNumber}
        />
      </div>

      <AttachmentInformation
        url={attachmentUpload?.url}
        name={attachmentUpload?.originalName}
      />

      <ItemInformation
        items={items}
        mode={mode}
        totals={totals}
        roundOff={data.isRoundOff}
        discountLabel={
          discountType === DiscountType.PERCENTAGE &&
          discountValue !== null &&
          discountValue !== undefined
            ? `Discount (${Number(discountValue)}%)`
            : "Discount"
        }
      />

      <AddressInformation
        billingAddress={billingAddress}
        shippingAddress={shippingAddress}
        isShippingAddress={isShippingAddress}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TermsInformation termsConditions={termsConditions} />
        <NotesInformation notes={notes} />
      </div>

      <CommentInformation quotationId={id} />

      <PrintPreview open={open} close={closePreview} url={previewUrl} />
    </div>
  );
};

export default QuotationDetail;
