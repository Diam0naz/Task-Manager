import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "TaskManager | Web3 Task Manager",
  description: "A blockchain-powered decentralized task manager",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "dark")}
    >
      <body className="min-h-full flex flex-col bg-[#07070a] text-[#e2e8f0]">
        {children}
      </body>
    </html>
  );
}

