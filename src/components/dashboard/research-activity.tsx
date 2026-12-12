import { FlaskConical } from "lucide-react";
import type { ExperimentSummary } from "../../server/queries/dashboard";

import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const statusStyles: Record<string, string> = {
  Queued: "bg-violet-100 text-violet-700",
  Running: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
};

export default function ResearchActivity({
  experiments,
}: {
  experiments: ExperimentSummary[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Experiment Overview</CardTitle>
      </CardHeader>

      <CardContent>
        {experiments.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {experiments.map((experiment) => (
              <div
                key={experiment.Status}
                className="flex items-center gap-4 rounded-xl border p-4"
              >
                <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                  <FlaskConical className="size-5" aria-hidden="true" />
                </div>

                <div className="space-y-2">
                  <Badge
                    variant="secondary"
                    className={statusStyles[experiment.Status]}
                  >
                    {experiment.Status}
                  </Badge>

                  <p className="text-2xl font-bold">{experiment.Count}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No experiments found.</p>
        )}
      </CardContent>
    </Card>
  );
}
