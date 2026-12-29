import { PaymentMethod } from "@/enums/payment";

const defaultExpense = {
  amount: 0,
  note: null,
  paymentMethod: PaymentMethod.CASH,
  date: new Date(),
  attachmentUpload: null,
};

export { defaultExpense };
