import { Bell } from "lucide-react";

import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { SidebarTrigger } from "../../components/ui/sidebar";

export default function Header() {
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

        <Avatar className="size-9">
          <AvatarFallback className="bg-violet-100 text-violet-700">
            DB
          </AvatarFallback>
        </Avatar>

        <span className="hidden text-sm font-medium sm:block">Daniyal</span>
      </div>
    </header>
  );
}
