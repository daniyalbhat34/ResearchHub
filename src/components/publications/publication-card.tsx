import { BookOpen } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export const publicationStatuses = ["Draft", "Submitted", "Published"] as const;

export type PublicationStatus = (typeof publicationStatuses)[number];

export type Publication = {
  id: number;
  title: string;
  authors: string;
  year: number;
  lab: string;
  status: PublicationStatus;
};

const statusStyles: Record<PublicationStatus, string> = {
  Draft: "bg-violet-100 text-violet-700",
  Submitted: "bg-blue-100 text-blue-700",
  Published: "bg-green-100 text-green-700",
};

type PublicationCardProps = {
  publication: Publication;
};

export default function PublicationCard({ publication }: PublicationCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <BookOpen className="size-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg">{publication.title}</CardTitle>

            <p className="mt-2 text-sm text-muted-foreground">
              {publication.authors}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>{publication.lab}</span>

          <span className="text-muted-foreground">{publication.year}</span>

          <Badge
            variant="secondary"
            className={statusStyles[publication.status]}
          >
            {publication.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
