import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "../../components/ui/card";

type MetricCardProps = {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
};

export default function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: MetricCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-6">
        <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
          <Icon className="size-6" aria-hidden="true" />
        </div>

        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>

          <p className="mt-2 text-3xl font-bold">{value}</p>

          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
