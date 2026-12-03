import { Microscope } from "lucide-react";

import { Badge } from "../../components/ui/badge";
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
  lead: string;
  description: string;
};

export default function LabCard({ lab }: { lab: Lab }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <Microscope className="size-5" aria-hidden="true" />
          </div>

          <Badge variant="secondary">{lab.department}</Badge>
        </div>

        <CardTitle className="mt-4 text-lg">{lab.name}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{lab.description}</p>

        <p className="text-sm">
          <span className="font-medium">Lab lead:</span> {lab.lead}
        </p>
      </CardContent>
    </Card>
  );
}
