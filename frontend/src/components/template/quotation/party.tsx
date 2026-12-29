import { Text, View } from "@react-pdf/renderer";

import { formatPhone } from "@/lib/formatter";

import { addressLine } from "./helper";
import { styles } from "./styles";
import { PdfAddress, QuotationPdfData } from "./type";

const PartyBlock = ({ title, address, data }: { title: string; address?: PdfAddress | null; data: QuotationPdfData }) => {
  const customer = data.customer;

  return (
    <View style={styles.half}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={[styles.blockText, styles.bold]}>{customer?.name || "-"}</Text>
      {customer?.companyName ? <Text style={styles.blockText}>{customer.companyName}</Text> : null}
      {addressLine(address) ? <Text style={styles.blockText}>{addressLine(address)}</Text> : null}
      {customer?.phone ? <Text style={styles.blockText}>Phone: {formatPhone(customer.phone) || customer.phone}</Text> : null}
      {customer?.email ? <Text style={styles.blockText}>Email: {customer.email}</Text> : null}
      {customer?.businessNumber ? <Text style={styles.blockText}>GSTIN: {customer.businessNumber}</Text> : null}
    </View>
  );
};

const QuotationParties = ({ data }: { data: QuotationPdfData }) => {
  const shipping = data.shippingAddress || data.billingAddress;

  return (
    <View style={styles.parties}>
      <PartyBlock title="Billed To:" address={data.billingAddress} data={data} />
      <PartyBlock title="Shipped To:" address={shipping} data={data} />
    </View>
  );
};

export default QuotationParties;
