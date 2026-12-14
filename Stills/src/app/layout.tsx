import { LucideProvider } from "lucide-react";
import type { Metadata } from "next";

import { AppHeader } from "@/components/app-header";
import { ACCOUNT } from "@/content/account";
import { CreditsProvider } from "@/features/credits/credits-provider";
import { PhotoProvider } from "@/features/photo/photo-provider";
import { TakesProvider } from "@/features/takes/takes-provider";
import { fontVariables } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "stills", template: "%s · stills" },
  description: "Bring a still to life.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-canvas font-sans text-body text-ink antialiased">
        <LucideProvider size={16} strokeWidth={1.75}>
          <CreditsProvider initialBalance={ACCOUNT.credits}>
            <TakesProvider>
              <PhotoProvider>
                <AppHeader />
                {children}
              </PhotoProvider>
            </TakesProvider>
          </CreditsProvider>
        </LucideProvider>
      </body>
    </html>
  );
}
