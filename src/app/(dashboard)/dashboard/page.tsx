import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  BookOpen,
  FlaskConical,
  FolderKanban,
  Microscope,
  Users,
  Wrench,
} from "lucide-react";

import { auth } from "../../../server/auth";
import { getUserByEmail } from "../../../server/queries/users";
import { getDashboardData } from "../../../server/queries/dashboard";

import MetricCard from "../../../components/dashboard/metric-card";
import RecentProjects from "../../../components/dashboard/recent-projects";
import LabOverview from "../../../components/dashboard/lab-overview";
import ResearchActivity from "../../../components/dashboard/research-activity";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-muted-foreground">
          Loading dashboard...
        </p>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await getUserByEmail(session.user.email);

  if (!user || !user.is_active) {
    redirect("/login?error=AccessDenied");
  }

  const data = await getDashboardData(
    user.user_id,
    user.platform_role === "admin",
  );

  const name = user.name || session.user.name || "Researcher";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {name}</h1>

        <p className="mt-2 text-muted-foreground">
          Your research workspace at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Labs"
          value={data.stats.Labs}
          description="Labs you can access"
          icon={Microscope}
        />

        <MetricCard
          title="Projects"
          value={data.stats.Projects}
          description="Projects in accessible labs"
          icon={FolderKanban}
        />

        <MetricCard
          title="Researchers"
          value={data.stats.Researchers}
          description="Researcher profiles you can access"
          icon={Users}
        />

        <MetricCard
          title="Running Experiments"
          value={data.stats.Running_Experiments}
          description="Experiments currently marked running"
          icon={FlaskConical}
        />

        <MetricCard
          title="Available Equipment"
          value={data.stats.Available_Equipment}
          description="Equipment marked available"
          icon={Wrench}
        />

        <MetricCard
          title="Publications"
          value={data.stats.Publications}
          description="Publications linked to accessible projects"
          icon={BookOpen}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentProjects projects={data.projects} />
        </div>

        <LabOverview labs={data.labs} />
      </div>

      <ResearchActivity experiments={data.experiments} />
    </div>
  );
}
