import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  FolderKanban,
  Microscope,
  Pencil,
  Trash2,
} from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export type Project = {
  Project_Id: number;
  Title: string;
  Start_Date: string;
  Description: string;
  Lab_No: number;
  Lab_Name: string;
};

type ProjectCardProps = {
  project: Project;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  disabled?: boolean;
};

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
  disabled = false,
}: ProjectCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <FolderKanban className="size-5" aria-hidden="true" />
          </div>

          <Badge variant="secondary">Project #{project.Project_Id}</Badge>
        </div>

        <CardTitle className="mt-4 text-lg">
          <Link
            href={`/projects/${project.Project_Id}`}
            className="hover:text-violet-600"
          >
            {project.Title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm text-muted-foreground">{project.Description}</p>

        <div className="flex items-center gap-2 text-sm">
          <Microscope
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span>{project.Lab_Name}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <CalendarDays
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />

          <time dateTime={project.Start_Date}>
            Started {project.Start_Date}
          </time>
        </div>

        <Link
          href={`/projects/${project.Project_Id}`}
          className="mt-auto flex items-center justify-between pt-3 text-sm font-medium text-violet-600 hover:underline"
        >
          View project
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>

        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => onEdit(project)}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </Button>
            )}

            {onDelete && (
              <Button
                type="button"
                variant="destructive"
                disabled={disabled}
                onClick={() => onDelete(project)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Delete
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
