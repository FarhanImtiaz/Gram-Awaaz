import { Suspense } from "react";

// The meeting id comes from the URL at runtime; stream it in.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
