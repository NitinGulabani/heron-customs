/** Groups the digits of a decimal that came as text. A number could lose some. */
const formatDecimal = (value?: string | null): string => {
  if (!value) return "-";

  const [whole, fraction] = value.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
};

export { formatDecimal };
