"use client";

import { MainFooter } from "./footer";
import { MainNavbar } from "./navbar";

const MainLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background text-foreground">
    <MainNavbar />
    <main className="flex-1">{children}</main>
    <MainFooter />
  </div>
);

export default MainLayout;
