import type { ReactNode } from "react";
import AppSidebar from "../../components/layout/sidebar";
import { SidebarProvider, SidebarTrigger } from "../../components/ui/sidebar";
import Header from "../../components/layout/header";
import { Suspense } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <div
              className="h-16 shrink-0 border-b"
              role="status"
              aria-label="Loading header"
            />
          }
        >
          <Header />
        </Suspense>

        <main className="flex-1 p-6 ">{children}</main>
      </div>
    </SidebarProvider>
  );
}
