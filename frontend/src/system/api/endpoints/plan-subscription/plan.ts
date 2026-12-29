import { resource } from "../../helper/endpoint";

const plan = {
  ...resource(),
  upgrade: {
    method: "post",
    path: "upgrade",
  },
  status: {
    method: "put",
    path: "status/:id",
  },
  syncPayment: {
    method: "post",
    path: "sync-payment",
  },
  cancelPayment: {
    method: "post",
    path: "cancel-payment",
  },
  currentSubscription: {
    method: "get",
    path: "current-subscription",
  },
};

export { plan };
