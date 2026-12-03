"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from "../ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  BookOpen,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  Microscope,
  Settings,
  Users,
  Wrench,
} from "lucide-react";

const navigation = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Labs", href: "/labs", icon: Microscope },
  { title: "Projects", href: "/projects", icon: FolderKanban },
  { title: "Experiments", href: "/experiments", icon: FlaskConical },
  { title: "Researchers", href: "/researchers", icon: Users },
  { title: "Publications", href: "/publications", icon: BookOpen },
  { title: "Equipment", href: "/equipment", icon: Wrench },
];

export default function AppSidebar() {
  const pathname = usePathname();
  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="flex items-center gap-4 p-2 text-xl font-bold"
        >
          <FlaskConical className="size-7 text-violet-600" />
          <span>ResearchHub</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroupLabel>Workspace</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-2">
            {navigation.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive(item.href)}
                  className="data-[active=true]:bg-violet-100 data-[active=true]:text-violet-700"
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={isActive("/settings")}
              className="data-[active=true]:bg-violet-100 data-[active=true]:text-violet-700"
            >
              <Link
                href="/settings"
                aria-current={pathname === "/settings" ? "page" : undefined}
              >
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
