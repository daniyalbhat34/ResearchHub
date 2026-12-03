import { BookOpen, FlaskConical, FolderKanban, Wrench } from "lucide-react";
import MetricCard from "../../../components/dashboard/metric-card";
import RecentProjects from "../../../components/dashboard/recent-projects";
import UpcomingReservations from "../../../components/dashboard/upcoming-reservations";
import ResearchActivity from "../../../components/dashboard/research-activity";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, Daniyal</h1>

        <p className="mt-2 text-muted-foreground">
          Your research workspace at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Active Projects"
          value={12}
          description="3 started this month"
          icon={FolderKanban}
        />

        <MetricCard
          title="Running Experiments"
          value={8}
          description="2 completed today"
          icon={FlaskConical}
        />

        <MetricCard
          title="Available Equipment"
          value={24}
          description="Across 6 equipment rooms"
          icon={Wrench}
        />

        <MetricCard
          title="Publications"
          value={36}
          description="4 added this semester"
          icon={BookOpen}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentProjects />
        </div>

        <UpcomingReservations />
      </div>
      <ResearchActivity />
    </div>
  );
}
