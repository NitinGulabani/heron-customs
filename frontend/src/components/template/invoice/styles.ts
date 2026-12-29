import { Font, StyleSheet } from "@react-pdf/renderer";

Font.register({
  family: "NotoSans",
  fonts: [
    {
      src: "/fonts/NotoSans-Regular.ttf",
      fontWeight: "normal",
    },
    {
      src: "/fonts/NotoSans-Bold.ttf",
      fontWeight: "bold",
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 15,
    fontSize: 8,
    color: "#222222",
    fontFamily: "NotoSans",
  },

  title: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  between: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  company: {
    width: "60%",
    flexDirection: "row",
    alignItems: "flex-start",
  },

  logo: {
    width: 54,
    height: 40,
    objectFit: "contain",
    marginRight: 14,
    marginTop: 6,
  },

  companyName: {
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 2,
  },

  tagline: {
    fontSize: 8,
    color: "#555555",
    marginBottom: 2,
  },

  meta: {
    width: "40%",
    alignItems: "flex-end",
  },

  metaLine: {
    fontSize: 8,
    marginBottom: 2,
    textAlign: "right",
  },

  bold: {
    fontWeight: "bold",
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#dddddd",
    marginTop: 8,
    marginBottom: 6,
  },

  parties: {
    flexDirection: "row",
    marginTop: 4,
    marginBottom: 6,
  },

  half: {
    width: "50%",
    paddingRight: 9,
  },

  sectionTitle: {
    fontSize: 8,
    fontWeight: "bold",
    borderBottomWidth: 1,
    borderBottomColor: "#cccccc",
    paddingBottom: 2,
    marginBottom: 3,
  },

  blockText: {
    fontSize: 8,
    lineHeight: 1.8,
    marginBottom: 2,
  },

  message: {
    fontSize: 8,
    marginBottom: 6,
    lineHeight: 1.4,
  },

  table: {
    marginTop: 4,
  },

  tableHead: {
    flexDirection: "row",
    backgroundColor: "#4a4a4a",
    color: "#ffffff",
    alignItems: "center",
  },

  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#dddddd",
    alignItems: "center",
    minHeight: 44,
  },

  cell: {
    paddingVertical: 4,
    paddingHorizontal: 3,
    fontSize: 8,
  },

  headCell: {
    paddingVertical: 5,
    paddingHorizontal: 3,
    fontSize: 8,
    fontWeight: "bold",
    color: "#ffffff",
  },

  top: {
    alignSelf: "flex-start",
  },

  right: {
    textAlign: "right",
  },

  center: {
    textAlign: "center",
  },

  thumb: {
    width: 36,
    height: 36,
    objectFit: "cover",
    borderRadius: 3,
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderTopWidth: 2,
    borderTopColor: "#444444",
    fontWeight: "bold",
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 2,
  },

  grand: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    color: "#ffffff",
    marginTop: 2,
    paddingVertical: 4,
    fontWeight: "bold",
    fontSize: 10,
  },

  words: {
    marginTop: 8,
    marginBottom: 4,
    paddingVertical: 4,
    fontSize: 9,
  },

  terms: {
    backgroundColor: "#f9f9f9",
    borderLeftWidth: 3,
    borderLeftColor: "#4a4a4a",
    padding: 6,
    marginBottom: 6,
    lineHeight: 1.5,
    fontSize: 8,
  },

  footer: {
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: "#4a4a4a",
    paddingTop: 8,
  },

  signRow: {
    flexDirection: "row",
    marginTop: 4,
    marginBottom: 4,
  },

  signCol: {
    width: "50%",
  },

  signRight: {
    width: "50%",
    alignItems: "center",
  },

  signLine: {
    borderBottomWidth: 1,
    borderBottomColor: "#222222",
    width: 120,
    height: 12,
    marginTop: 2,
    marginBottom: 2,
  },

  signature: {
    width: 75,
    height: 40,
    objectFit: "contain",
    marginTop: 2,
    marginBottom: 2,
  },

  signatureLeft: {
    width: 90,
    height: 55,
    objectFit: "contain",
    marginTop: 4,
    marginBottom: 2,
    alignSelf: "flex-start",
  },

  qr: {
    width: 72,
    height: 72,
    objectFit: "contain",
    marginTop: 4,
    marginBottom: 4,
  },

  generated: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#dddddd",
    textAlign: "center",
    color: "#555555",
    fontSize: 8,
  },
});

export { styles };
