import Link from "next/link";
import type { DashboardProject } from "../../server/queries/dashboard";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

export default function RecentProjects({
  projects,
}: {
  projects: DashboardProject[];
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>Recent Projects</CardTitle>

          <Link
            href="/projects"
            className="text-sm font-medium text-violet-600 hover:underline"
          >
            View all
          </Link>
        </div>

        <p className="text-sm text-muted-foreground">
          Ordered by project start date.
        </p>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Lab</TableHead>
              <TableHead>Start date</TableHead>
              <TableHead>Researchers</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {projects.length > 0 ? (
              projects.map((project) => (
                <TableRow key={project.Project_Id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/projects/${project.Project_Id}`}
                      className="hover:text-violet-600 hover:underline"
                    >
                      {project.Title}
                    </Link>
                  </TableCell>

                  <TableCell>{project.Lab_Name}</TableCell>

                  <TableCell className="whitespace-nowrap">
                    <time dateTime={project.Start_Date}>
                      {project.Start_Date}
                    </time>
                  </TableCell>

                  <TableCell>{project.Researcher_Count}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-28 text-center text-muted-foreground"
                >
                  No projects found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
