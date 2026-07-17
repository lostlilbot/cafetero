import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cafetero · Café de Especialidad · Siguatepeque",
  description:
    "Cafetero — Café de especialidad en Siguatepeque, Honduras. Ordena, programa tu recogida y chatea con tu barista.",
  manifest: "/manifest.json",
  applicationName: "Cafetero",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cafetero",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#2C1A11",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(()=>{}); }); }`,
          }}
        />
      </body>
    </html>
  );
}
