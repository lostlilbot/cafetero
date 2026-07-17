"use client";

import { I18nProvider } from "@/lib/i18n-context";
import { CartProvider } from "@/lib/cart-context";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <CartProvider>{children}</CartProvider>
    </I18nProvider>
  );
}
