import type { ReactNode } from "react";

import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <PublicHeader />

      <main className="min-h-[calc(100vh-72px)]">
        {children}
      </main>

      <PublicFooter />
    </>
  );
}