import { Document, Page, Text, View, Font } from "@react-pdf/renderer";

import InvoiceFooter from "./footer";
import InvoiceHeader from "./header";
import { plainText } from "./helper";
import InvoiceItems from "./items";
import InvoiceParties from "./party";
import { styles } from "./styles";
import { InvoicePdfData } from "./type";

Font.register({
  family: "NotoSans",
  src: "/fonts/NotoSans-Regular.ttf",
});

const InvoiceDocument = ({ data }: { data: InvoicePdfData }) => {
  const topMessage = plainText(String(data.settings?.topMessage || ""));

  return (
    <Document title={`Invoice ${data.invoiceNumber}`}>
      <Page size="A4" orientation="portrait" style={styles.page}>
        <InvoiceHeader data={data} />
        <View style={styles.divider} />
        <InvoiceParties data={data} />
        {topMessage ? <Text style={styles.message}>{topMessage}</Text> : null}
        <InvoiceItems data={data} />
        <InvoiceFooter data={data} />
      </Page>
    </Document>
  );
};

export default InvoiceDocument;
