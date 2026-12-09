import { MapPin, Microscope } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export type Lab = {
  Lab_No: number;
  Name: string;
  Department: string;
  Location: string;
};

export default function LabCard({ lab }: { lab: Lab }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <Microscope className="size-5" aria-hidden="true" />
          </div>

          <Badge variant="secondary">{lab.Department}</Badge>
        </div>

        <CardTitle className="mt-4 text-lg">
          {lab.Name}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Lab number: {lab.Lab_No}
        </p>

        <div className="flex items-start gap-2 text-sm">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          <span>{lab.Location}</span>
        </div>
      </CardContent>
    </Card>
  );
}
