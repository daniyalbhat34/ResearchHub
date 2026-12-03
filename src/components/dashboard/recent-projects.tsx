import Link from "next/link";

import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

const projects = [
  {
    id: 1,
    title: "Traffic AI",
    lead: "Daniyal Bhat",
    status: "Active",
    progress: 72,
  },
  {
    id: 2,
    title: "Campus Energy Forecasting",
    lead: "Sara Khan",
    status: "Active",
    progress: 58,
  },
  {
    id: 3,
    title: "Research Discovery",
    lead: "Ali Ahmed",
    status: "Planning",
    progress: 24,
  },
];

export default function RecentProjects() {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Recent Projects</CardTitle>

        <Link
          href="/projects"
          className="text-sm font-medium text-violet-600 hover:underline"
        >
          View all
        </Link>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Lead Researcher</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">{project.title}</TableCell>

                <TableCell>{project.lead}</TableCell>

                <TableCell>
                  <Badge
                    variant="secondary"
                    className={
                      project.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-violet-100 text-violet-700"
                    }
                  >
                    {project.status}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-3">
                    <progress
                      value={project.progress}
                      max={100}
                      aria-label={`${project.title} progress`}
                      className="h-2 w-24 overflow-hidden rounded-full
                        [&::-webkit-progress-bar]:bg-muted
                        [&::-webkit-progress-value]:rounded-full
                        [&::-webkit-progress-value]:bg-violet-600
                        [&::-moz-progress-bar]:bg-violet-600"
                    />

                    <span className="text-sm text-muted-foreground">
                      {project.progress}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
