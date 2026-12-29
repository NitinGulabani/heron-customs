const alertMessages: Record<string, string> = {
  askLogout: "Are you sure to logout?",
  askPaymentCancel: "Are you sure to cancel payment?",
  askPaymentRemove: "Are you sure to remove payment?",
  askBulkPayment: "Are you sure to cancel payments?",
  askRemoveImage: "Are you sure to remove this image?",
  askRemoveVideo: "Are you sure to remove this video?",
  askPaymentRefund: "Are you sure to request refund?",
};

const variantMap = {
  info: "bg-sky-100 text-sky-700",
  success: "bg-success/50 text-white",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-500/50 text-white",
};

export { alertMessages, variantMap };
