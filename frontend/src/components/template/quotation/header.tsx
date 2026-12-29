import { Image, Text, View } from "@react-pdf/renderer";

import { formatState } from "@/lib/formatter";

import { addressLine, enabled, quotationDate } from "./helper";
import { styles } from "./styles";
import { QuotationPdfData } from "./type";

const QuotationHeader = ({ data }: { data: QuotationPdfData }) => {
  const temporary = enabled(data.settings?.temporary);
  const company = data.company;
  const branch = data.branch;
  const contact = [branch?.phone, branch?.email].filter(Boolean).join(" | ");

  return (
    <View>
      <Text style={styles.title}>QUOTATION</Text>

      <View style={styles.between}>
        <View style={styles.company}>
          {!temporary && company?.logo ? (
            <Image src={company.logo} style={styles.logo} />
          ) : null}

          <View>
            {!temporary ? (
              <Text style={styles.companyName}>
                {company?.name || data.companyName || ""}
              </Text>
            ) : null}
            {!temporary && company?.brandName ? (
              <Text style={styles.tagline}>({company.brandName})</Text>
            ) : null}
            {!temporary && branch?.address ? (
              <Text style={styles.blockText}>
                {addressLine(branch.address)}
              </Text>
            ) : null}
            {!temporary && contact ? (
              <Text style={styles.blockText}>{contact}</Text>
            ) : null}
            {!temporary && company?.businessLabel && company?.businessNumber ? (
              <Text style={styles.blockText}>
                <Text style={styles.bold}>{company.businessLabel}: </Text>
                {company.businessNumber}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.meta}>
          <Text style={styles.metaLine}>
            <Text style={styles.bold}>Quotation No: </Text>
            {data.quotationNumber}
          </Text>
          <Text style={styles.metaLine}>
            <Text style={styles.bold}>Date: </Text>
            {quotationDate(data)}
          </Text>
          <Text style={styles.metaLine}>
            <Text style={styles.bold}>Place of Supply: </Text>
            {formatState(
              branch?.address?.state,
              branch?.address?.countryCode,
            ) || "-"}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default QuotationHeader;
