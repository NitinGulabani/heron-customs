// The file itself is the problem, so trying again cannot help.
// The message is shown to users.
class UnreadableInvoice extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnreadableInvoice";
  }
}

export { UnreadableInvoice };
