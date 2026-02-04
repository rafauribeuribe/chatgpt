import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "@/context/SessionContext";

export const metadata: Metadata = {
  title: "Sales Training Roleplay | Entrenamiento de Ventas",
  description: "Aplicación de entrenamiento para vendedores con roleplay interactivo, reconocimiento de voz y evaluación con IA",
  keywords: ["ventas", "entrenamiento", "roleplay", "sales training", "objeciones", "cita comercial"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
