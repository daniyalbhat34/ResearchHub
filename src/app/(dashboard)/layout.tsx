import type { ReactNode } from "react";
import AppSidebar from "../../components/layout/sidebar";
import { SidebarProvider, SidebarTrigger } from "../../components/ui/sidebar";
import Header from "../../components/layout/header";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <main className="flex-1 p-6 ">{children}</main>
      </div>
    </SidebarProvider>
  );
}
