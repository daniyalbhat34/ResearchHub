import { Mail, Microscope, Pencil, Trash2 } from "lucide-react";

import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export type ResearcherLab = {
  Lab_No: number;
  Name: string;
  Department: string;
};

export type Researcher = {
  Id: number;
  Name: string;
  Email: string;
  Position: string;
  Address: string | null;
  Labs: ResearcherLab[];
};

type ResearcherCardProps = {
  researcher: Researcher;
  onEdit: (researcher: Researcher) => void;
  onDelete: (researcher: Researcher) => void;
  disabled?: boolean;
};

export default function ResearcherCard({
  researcher,
  onEdit,
  onDelete,
  disabled,
}: ResearcherCardProps) {
  const initials = researcher.Name.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar className="size-12">
              <AvatarFallback className="bg-violet-100 font-semibold text-violet-700">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-2">
              <CardTitle className="break-words text-lg">
                {researcher.Name}
              </CardTitle>

              <Badge variant="secondary">{researcher.Position}</Badge>
            </div>
          </div>

          <div className="flex shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${researcher.Name}`}
              onClick={() => onEdit(researcher)}
              disabled={disabled}
            >
              <Pencil className="size-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${researcher.Name}`}
              onClick={() => onDelete(researcher)}
              disabled={disabled}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-start gap-2 text-sm">
          <Mail
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />

          <a
            href={`mailto:${researcher.Email}`}
            className="break-all text-violet-600 hover:underline"
          >
            {researcher.Email}
          </a>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground">
            Research labs
          </p>

          {researcher.Labs.length > 0 ? (
            researcher.Labs.map((lab) => (
              <div key={lab.Lab_No} className="flex items-start gap-2 text-sm">
                <Microscope
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />

                <div>
                  <p className="font-medium">{lab.Name}</p>

                  <p className="text-muted-foreground">{lab.Department}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No labs assigned.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
