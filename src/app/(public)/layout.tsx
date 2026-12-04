
import type { ReactNode } from "react";

import { PublicHeader } from "@/components/public/header";

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <PublicHeader />

      <div className="min-h-[calc(100vh-72px)]">
        {children}
      </div>
    </>
  );
}
