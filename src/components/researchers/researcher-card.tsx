import { GraduationCap, Microscope } from "lucide-react";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export type Researcher = {
  id: number;
  name: string;
  role: "Student" | "Professor" | "Admin";
  department: string;
  lab: string;
  interests: string[];
};

const roleStyles = {
  Student: "bg-violet-100 text-violet-700",
  Professor: "bg-blue-100 text-blue-700",
  Admin: "bg-green-100 text-green-700",
};

export default function ResearcherCard({
  researcher,
}: {
  researcher: Researcher;
}) {
  const initials = researcher.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="size-12">
            <AvatarFallback className="bg-violet-100 font-semibold text-violet-700">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-2">
            <CardTitle className="text-lg">
              {researcher.name}
            </CardTitle>

            <Badge
              variant="secondary"
              className={roleStyles[researcher.role]}
            >
              {researcher.role}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-start gap-2 text-sm">
          <GraduationCap
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span>{researcher.department}</span>
        </div>

        <div className="flex items-start gap-2 text-sm">
          <Microscope
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span>{researcher.lab}</span>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Research interests
          </p>

          <div className="flex flex-wrap gap-2">
            {researcher.interests.map((interest) => (
              <Badge key={interest} variant="secondary">
                {interest}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}