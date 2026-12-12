import Link from "next/link";
import { Microscope } from "lucide-react";
import type { DashboardLab } from "../../server/queries/dashboard";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export default function LabOverview({ labs }: { labs: DashboardLab[] }) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Labs</CardTitle>

        <Link
          href="/labs"
          className="text-sm font-medium text-violet-600 hover:underline"
        >
          View all
        </Link>
      </CardHeader>

      <CardContent>
        {labs.length > 0 ? (
          <ul className="divide-y">
            {labs.map((lab) => (
              <li
                key={lab.Lab_No}
                className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                  <Microscope className="size-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 space-y-1">
                  <Link
                    href={`/labs/${lab.Lab_No}`}
                    className="font-semibold hover:text-violet-600 hover:underline"
                  >
                    {lab.Name}
                  </Link>

                  <p className="text-xs text-muted-foreground">
                    {lab.Department}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {lab.Project_Count} projects · {lab.Equipment_Count}{" "}
                    equipment items
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No labs found.</p>
        )}
      </CardContent>
    </Card>
  );
}
