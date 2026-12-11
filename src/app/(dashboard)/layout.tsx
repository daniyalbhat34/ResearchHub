import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

import { auth } from "../../server/auth";
import { getUserByEmail } from "../../server/queries/users";
import AppSidebar from "../../components/layout/sidebar";
import { SidebarProvider } from "../../components/ui/sidebar";
import Header from "../../components/layout/header";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6">Loading workspace...</p>}>
      <ProtectedDashboard>{children}</ProtectedDashboard>
    </Suspense>
  );
}

async function ProtectedDashboard({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await getUserByEmail(session.user.email);

  if (!user || !user.is_active) {
    redirect("/login?error=AccessDenied");
  }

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

        <main className="flex-1 p-6">{children}</main>
      </div>
    </SidebarProvider>
  );
}
