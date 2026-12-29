import { resource } from "../../helper/endpoint";

const setting = resource();

const userSetting = {
  list: {
    path: "list/:type",
    method: "get",
  },

  updateInvoice: {
    path: "invoice",
    method: "put",
  },

  updateQuotation: {
    path: "quotation",
    method: "put",
  },

  updatePurchaseOrder: {
    path: "purchase-order",
    method: "put",
  },

  updateWhatsapp: {
    path: "whatsapp",
    method: "put",
  },

  updateTheme: {
    path: "theme",
    method: "put",
  },
};

export { setting, userSetting };
