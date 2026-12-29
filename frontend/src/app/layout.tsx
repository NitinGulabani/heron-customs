import type { Metadata } from "next";

import { Lato, Poppins } from "next/font/google";

import "./globals.css";

import QueryClientProviderContainer from "@/provider/api";
import { ProviderContainer } from "@/provider";

export const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-secondary",
});

export const lato = Lato({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-primary",
});

export const metadata: Metadata = {
  title: "Billaro - Easy Quotation & Fast Invoice",
  description:
    "Billaro is a smart mobile and web software application designed for business owners to create instant quotations, manage invoices, track full or partial payments, and view profit and loss reports from one simple dashboard",
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${lato.variable} h-full`}
      // suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-primary">
        <QueryClientProviderContainer>
          <ProviderContainer>{children}</ProviderContainer>
        </QueryClientProviderContainer>
      </body>
    </html>
  );
};

export default RootLayout;
