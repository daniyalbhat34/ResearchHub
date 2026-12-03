import Link from "next/link";
import { ArrowUpRight, FolderKanban, Users } from "lucide-react";

import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export type Project = {
  id: number;
  title: string;
  description: string;
  status: "Planning" | "Active" | "Completed";
  members: number;
  progress: number;
};

type ProjectCardProps = {
  project: Project;
};

const statusStyles = {
  Planning: "bg-violet-100 text-violet-700",
  Active: "bg-green-100 text-green-700",
  Completed: "bg-blue-100 text-blue-700",
};

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <FolderKanban className="size-5" aria-hidden="true" />
          </div>

          <Badge variant="secondary" className={statusStyles[project.status]}>
            {project.status}
          </Badge>
        </div>

        <CardTitle className="mt-4 text-lg">
          <Link
            href={`/projects/${project.id}`}
            className="hover:text-violet-600"
          >
            {project.title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <p className="text-sm text-muted-foreground">{project.description}</p>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          <span>{project.members} members</span>
        </div>

        <div className="mt-auto">
          <div className="mb-2 flex justify-between text-xs">
            <span>Progress</span>
            <span>{project.progress}%</span>
          </div>

          <progress
            value={project.progress}
            max={100}
            aria-label={`${project.title} progress`}
            className="h-2 w-full overflow-hidden rounded-full
              [&::-webkit-progress-bar]:bg-muted
              [&::-webkit-progress-value]:rounded-full
              [&::-webkit-progress-value]:bg-violet-600
              [&::-moz-progress-bar]:bg-violet-600"
          />
        </div>

        <Link
          href={`/projects/${project.id}`}
          className="flex items-center justify-between text-sm font-medium text-violet-600 hover:underline"
        >
          View project
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
