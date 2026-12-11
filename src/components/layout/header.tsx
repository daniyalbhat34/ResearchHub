import { UserPlus } from "lucide-react";
import { auth } from "../../server/auth";
import { Button } from "../../components/ui/button";
import { getLabs } from "../../server/queries/labs";
import { SidebarTrigger } from "../../components/ui/sidebar";
import ProfileMenu from "./profile-menu";
import InviteDialog from "./invite-dialog";
import { getUserByEmail } from "../../server/queries/users";

export default async function Header() {
  const session = await auth();
  const user = session?.user?.email
    ? await getUserByEmail(session.user.email)
    : undefined;

  const isAdmin = user?.is_active === true && user.platform_role === "admin";
  const labs = isAdmin ? await getLabs() : [];
  return (
    <header className="flex h-16 gap-3 border-b items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <span className="text-sm font-semibold">ResearchHub</span>
      </div>
      <div className="flex items-center gap-3">
        {isAdmin && <InviteDialog labs={labs} />}
        <ProfileMenu name={session?.user?.name ?? "Profile"} />
      </div>
    </header>
  );
}
