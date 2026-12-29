import { Image, Text, View } from "@react-pdf/renderer";

import { currencyPrefix, documentTotals, enabled, formatMoney, lineAmounts, plainText } from "./helper";
import { styles } from "./styles";
import { QuotationPdfData } from "./type";

const columnWidth = {
  index: 20,
  image: 46,
  name: 58,
  hsn: 36,
  sku: 36,
  qty: 28,
  unit: 30,
  price: 60,
  subtotal: 60,
  total: 64,
};

const QuotationItems = ({ data }: { data: QuotationPdfData }) => {
  const settings = data.settings ?? {};
  const showHsn = enabled(settings.showHsn);
  const showSku = enabled(settings.showSku);
  const showQuantity = enabled(settings.showQuantity);
  const prefix = currencyPrefix(data.branch?.currency);
  const totals = documentTotals(data);
  const quantity = (data.items ?? []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const columns = [
    { key: "index", label: "#", width: columnWidth.index, align: "center" as const },
    { key: "image", label: "Image", width: columnWidth.image, align: "center" as const },
    { key: "name", label: "Item Name", width: columnWidth.name, align: "left" as const },
    ...(showHsn ? [{ key: "hsn", label: "HSN", width: columnWidth.hsn, align: "center" as const }] : []),
    ...(showSku ? [{ key: "sku", label: "SKU", width: columnWidth.sku, align: "center" as const }] : []),
    { key: "description", label: "Description", flex: 1, align: "left" as const },
    ...(showQuantity
      ? [
          { key: "qty", label: "Qty", width: columnWidth.qty, align: "center" as const },
          { key: "unit", label: "Unit", width: columnWidth.unit, align: "center" as const },
        ]
      : []),
    { key: "price", label: "Unit Price", width: columnWidth.price, align: "right" as const },
    { key: "subtotal", label: "Subtotal", width: columnWidth.subtotal, align: "right" as const },
    { key: "total", label: "Line Total", width: columnWidth.total, align: "right" as const },
  ];

  const cellStyle = (column: (typeof columns)[number], head = false) => ({
    ...(column.width ? { width: column.width } : { flex: column.flex }),
    ...(head ? styles.headCell : styles.cell),
    textAlign: column.align,
  });

  const summaryLabel = {
    flex: 1,
    textAlign: "right" as const,
    paddingRight: 4,
    paddingVertical: 2,
    fontSize: 8,
  };

  const summaryValue = {
    width: columnWidth.total,
    textAlign: "right" as const,
    paddingHorizontal: 3,
    paddingVertical: 2,
    fontSize: 8,
  };

  return (
    <View style={styles.table}>
      <View style={styles.tableHead}>
        {columns.map((column) => (
          <Text key={column.key} style={cellStyle(column, true)}>
            {column.label}
          </Text>
        ))}
      </View>

      {(data.items ?? []).map((item, index) => {
        const amounts = lineAmounts(item, data.mode);
        const values: Record<string, string> = {
          index: String(index + 1),
          name: item.name || "-",
          hsn: item.hsnCode || "-",
          sku: item.sku || "-",
          description: plainText(item.description) || "-",
          qty: String(item.quantity ?? 0),
          unit: item.unitCode || "-",
          price: formatMoney(Number(item.itemCost) || 0, prefix),
          subtotal: formatMoney(amounts.subtotal, prefix),
          total: formatMoney(amounts.total, prefix),
        };

        return (
          <View key={`${item.name}-${index}`} style={styles.tableRow} wrap={false}>
            {columns.map((column) =>
              column.key === "image" ? (
                <View key={column.key} style={[cellStyle(column), { alignItems: "center" }]}>
                  {item.thumbnail ? (
                    <Image src={item.thumbnail} style={styles.thumb} />
                  ) : (
                    <Text>-</Text>
                  )}
                </View>
              ) : (
                <Text key={column.key} style={cellStyle(column)}>
                  {values[column.key]}
                </Text>
              ),
            )}
          </View>
        );
      })}

      <View style={styles.totalRow} wrap={false}>
        <Text style={[summaryLabel, styles.bold]}>TOTAL</Text>
        {showQuantity ? <Text style={[styles.cell, styles.center, styles.bold, { width: columnWidth.qty }]}>{quantity}</Text> : null}
        {showQuantity ? <Text style={{ width: columnWidth.unit }} /> : null}
        <Text style={{ width: columnWidth.price }} />
        <Text style={[summaryValue, styles.bold, { width: columnWidth.subtotal }]}>{formatMoney(totals.subtotal, prefix)}</Text>
        <Text style={[summaryValue, styles.bold]}>{formatMoney(totals.grandTotal, prefix)}</Text>
      </View>

      <View style={styles.summaryRow}>
        <Text style={summaryLabel}>Subtotal</Text>
        <Text style={summaryValue}>{formatMoney(totals.subtotal, prefix)}</Text>
      </View>

      {totals.discount > 0 ? (
        <View style={styles.summaryRow}>
          <Text style={[summaryLabel, styles.bold]}>Discount</Text>
          <Text style={summaryValue}>- {formatMoney(totals.discount, prefix)}</Text>
        </View>
      ) : null}

      {totals.tax > 0 ? (
        <View style={styles.summaryRow}>
          <Text style={[summaryLabel, styles.bold]}>
            Tax{data.taxCode ? ` (${data.taxCode}${data.taxValue ? ` ${Number(data.taxValue)}%` : ""})` : ""}
          </Text>
          <Text style={summaryValue}>+ {formatMoney(totals.tax, prefix)}</Text>
        </View>
      ) : null}

      <View style={styles.grand} wrap={false}>
        <Text style={[summaryLabel, styles.bold, { color: "#ffffff", fontSize: 10 }]}>Grand Total</Text>
        <Text style={[summaryValue, styles.bold, { color: "#ffffff", fontSize: 10 }]}>{formatMoney(totals.grandTotal, prefix)}</Text>
      </View>
    </View>
  );
};

export default QuotationItems;
