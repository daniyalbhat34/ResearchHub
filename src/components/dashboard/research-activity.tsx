import { BookOpen, FlaskConical, Users } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const activities = [
  {
    id: 1,
    title: "Experiment completed",
    description: "Vehicle detection benchmark in Traffic AI was completed.",
    time: "12 minutes ago",
    icon: FlaskConical,
  },
  {
    id: 2,
    title: "New publication added",
    description: "A research paper on campus energy forecasting was added.",
    time: "2 hours ago",
    icon: BookOpen,
  },
  {
    id: 3,
    title: "Researcher joined lab",
    description: "A new researcher joined the AI Systems Lab.",
    time: "5 hours ago",
    icon: Users,
  },
];

export default function ResearchActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Research Activity</CardTitle>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {activities.map((activity) => (
            <li
              key={activity.id}
              className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <activity.icon className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold">{activity.title}</p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {activity.description}
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  {activity.time}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
