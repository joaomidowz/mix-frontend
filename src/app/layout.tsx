import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mix Creator",
  description: "Plataforma web e desktop para gerenciar partidas privadas de CS2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
