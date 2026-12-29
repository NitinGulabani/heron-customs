import {
  Document,
  Font,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

import QuotationFooter from "./footer";
import QuotationHeader from "./header";
import { plainText } from "./helper";
import QuotationItems from "./items";
import QuotationParties from "./party";
import { styles } from "./styles";
import { QuotationPdfData } from "./type";

const QuotationDocument = ({ data }: { data: QuotationPdfData }) => {
  const topMessage = plainText(String(data.settings?.topMessage || ""));

  return (
    <Document title={`Quotation ${data.quotationNumber}`}>
      <Page size="A4" orientation="portrait" style={styles.page}>
        <QuotationHeader data={data} />
        <View style={styles.divider} />
        <QuotationParties data={data} />
        {topMessage ? <Text style={styles.message}>{topMessage}</Text> : null}
        <QuotationItems data={data} />
        <QuotationFooter data={data} />
      </Page>
    </Document>
  );
};

export default QuotationDocument;
