import { Image, Text, View } from "@react-pdf/renderer";

import { formatDate } from "@/lib/formatter";

import { amountInWords, documentTotals, enabled, paymentAccount, plainText } from "./helper";
import { styles } from "./styles";
import { QuotationPdfData } from "./type";

const QuotationFooter = ({ data }: { data: QuotationPdfData }) => {
  const settings = data.settings ?? {};
  const temporary = enabled(settings.temporary);
  const showPayment = !temporary && enabled(settings.showPaymentMethod);
  const showPersonalName = !temporary && enabled(settings.displayPersonalName);
  const showSignature = !temporary;
  const account = paymentAccount(data);
  const terms = plainText(data.termsConditions || String(settings.termsConditions || ""));
  const bottomMessage = plainText(String(settings.bottomMessage || ""));
  const notes = plainText(data.notes);
  const words = amountInWords(documentTotals(data).grandTotal);
  const companyName = data.company?.name || "";
  const brand = data.company?.brandName ? ` (${data.company.brandName})` : "";
  const bank = [account?.bankName, account?.accountNumber ? `A/C: ${account.accountNumber}` : "", account?.ifscCode ? `IFSC: ${account.ifscCode}` : ""]
    .filter(Boolean)
    .join(" | ");
  const upi = [account?.upiNumber ? `Number: ${account.upiNumber}` : "", account?.upiId ? `UPI ID: ${account.upiId}` : ""].filter(Boolean).join(" | ");
  const signatureUrl = data.branch?.signature || data.branch?.signatureUpload?.url || null;
  const qrUrl = account?.qrUpload?.url || null;

  return (
    <View>
      <Text style={styles.words}>
        <Text style={styles.bold}>Amount in Words: </Text>
        {words}
      </Text>

      {bottomMessage ? <Text style={styles.message}>{bottomMessage}</Text> : null}
      {notes ? <Text style={styles.message}>{notes}</Text> : null}

      <View style={styles.footer}>
        {terms ? (
          <View style={styles.terms}>
            <Text style={styles.bold}>Terms & Conditions:</Text>
            <Text>{terms}</Text>
          </View>
        ) : null}

        {showPayment && bank ? (
          <Text style={styles.blockText}>
            <Text style={styles.bold}>Bank Details: </Text>
            {bank}
          </Text>
        ) : null}

        {showPayment && upi ? (
          <Text style={styles.blockText}>
            <Text style={styles.bold}>UPI Details: </Text>
            {upi}
          </Text>
        ) : null}

        {showSignature ? (
          <View style={styles.signRow}>
            <View style={styles.signCol}>
              <Text style={styles.bold}>Receiver's Signature</Text>
              <View style={styles.signLine} />
              {signatureUrl ? <Image src={signatureUrl} style={styles.signatureLeft} /> : null}
            </View>

            <View style={styles.signRight}>
              <Text style={styles.bold}>
                For {companyName}
                {brand}
              </Text>
              {qrUrl ? <Image src={qrUrl} style={styles.qr} /> : null}
              <View style={styles.signLine} />
              <Text style={styles.bold}>Authorised Signatory</Text>
              {showPersonalName && data.company?.user?.name ? <Text>{data.company.user.name}</Text> : null}
            </View>
          </View>
        ) : null}

        <Text style={styles.generated}>{formatDate(new Date(), "DD MMM YYYY, hh:mm A")}</Text>
      </View>
    </View>
  );
};

export default QuotationFooter;
