import type { Metadata, Viewport } from "next";
// Fonts are self-hosted (npm @fontsource) so the app also works offline.
import "@fontsource/hind/500.css";
import "@fontsource/hind/600.css";
import "@fontsource/hind/700.css";
import "@fontsource/noto-sans-bengali/600.css";
import "@fontsource/noto-sans-tamil/600.css";
import "@fontsource/noto-sans-telugu/600.css";
import "@fontsource/noto-sans-kannada/600.css";
import "@fontsource/noto-sans-oriya/600.css";
import "@fontsource/noto-sans-gujarati/600.css";
import "@fontsource/noto-sans-gurmukhi/600.css";
import "@fontsource/noto-sans-malayalam/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gram Awaaz",
  description: "Voice-recorded, sealed, multilingual Gram Sabha minutes.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111418",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
