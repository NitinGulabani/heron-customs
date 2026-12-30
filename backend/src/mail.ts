import nodemailer, { Transporter } from "nodemailer";
import { config } from "./config";

type Mail = { to: string; subject: string; text: string };

let transporter: Transporter | null = null;

const sendMail = async (mail: Mail) => {
  if (!transporter) {
    const { host, port, user, password } = config.mail;

    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass: password } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  await transporter.sendMail({ from: config.mail.from, ...mail });
};

export { sendMail };
export type { Mail };
