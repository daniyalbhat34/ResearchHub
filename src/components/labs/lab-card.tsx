import { Microscope, Users, FolderKanban } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export type Lab = {
  id: number;
  name: string;
  department: string;
  description: string;
  lead: string;
  members: number;
  projects: number;
};

export default function LabCard({ lab }: { lab: Lab }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
          <Microscope className="size-6" aria-hidden="true" />
        </div>

        <CardTitle>{lab.name}</CardTitle>

        <p className="text-sm text-muted-foreground">{lab.department}</p>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{lab.description}</p>

        <p className="text-sm">
          <span className="font-medium">Lead:</span> {lab.lead}
        </p>

        <div className="flex flex-wrap gap-4 border-t pt-4 text-sm">
          <span className="flex items-center gap-2">
            <Users className="size-4" aria-hidden="true" />
            {lab.members} members
          </span>

          <span className="flex items-center gap-2">
            <FolderKanban className="size-4" aria-hidden="true" />
            {lab.projects} projects
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
