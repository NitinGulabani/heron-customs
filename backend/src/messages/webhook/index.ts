const webhookMessages = {
  create: "Webhook added. Copy its secret now, because it is not shown again.",
  list: "Webhooks fetched successfully",
  turnedOn: "Webhook turned on",
  turnedOff: "Webhook turned off",
  remove: "Webhook deleted",
  notFound: "Webhook not found",
  deliveries: "Deliveries fetched successfully",
  resend: "The message is being sent again",
  deliveryNotFound: "Delivery not found",
  stillSending: "This message is already waiting to be sent",
  isOff: "Turn the webhook on before you send a message again",
  tooMany: (limit: number) => `An organisation can have ${limit} webhooks. Delete one first.`,
  events: "Choose at least one event",
  url: {
    wrong: "Enter a full URL, such as https://partner.com/webhooks",
    https: "The URL must start with https://",
    credentials: "The URL cannot contain a user name or password",
    private: "The URL must lead to a public address, not to a local or private one",
    tooLong: "The URL is too long",
  },
};

export default webhookMessages;
