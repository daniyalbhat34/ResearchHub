import { Bell } from "lucide-react";
import { auth } from "../../server/auth";
import { Button } from "../../components/ui/button";
import { SidebarTrigger } from "../../components/ui/sidebar";
import ProfileMenu from "./profile-menu";

export default async function Header() {
  const session = await auth();
  return (
    <header className="flex h-16 gap-3 border-b items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <span className="text-sm font-semibold">ResearchHub</span>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
        </Button>

        <ProfileMenu name={session?.user?.name ?? "Profile"} />
      </div>
    </header>
  );
}
