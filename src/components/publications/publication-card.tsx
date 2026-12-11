import { BookOpen, ExternalLink, Pencil, Trash2 } from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";

export type Publication = {
  Publication_No: number;
  Title: string;
  Year: number;
  Url: string;
  Project_Id: number;
  Project_Title: string;
  Lab_Name: string;
  Authors: string;
};

type PublicationCardProps = {
  publication: Publication;
  onEdit?: (publication: Publication) => void;
  onDelete?: (publication: Publication) => void;
  disabled?: boolean;
};

export default function PublicationCard({
  publication,
  onEdit,
  onDelete,
  disabled = false,
}: PublicationCardProps) {
  const isSafeUrl = /^https?:\/\//i.test(publication.Url);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <BookOpen className="size-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg">
              {publication.Title}
            </CardTitle>

            <p className="mt-2 text-sm text-muted-foreground">
              Publication #{publication.Publication_No}
            </p>
          </div>

          <Badge variant="secondary">{publication.Year}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Authors: {publication.Authors || "No authors assigned"}
        </p>

        <div className="space-y-1 text-sm">
          <p>
            <span className="font-medium">Project:</span>{" "}
            {publication.Project_Title}
          </p>

          <p className="text-muted-foreground">
            {publication.Lab_Name}
          </p>
        </div>

        {isSafeUrl && (
          <a
            href={publication.Url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-violet-600 hover:underline"
          >
            Open publication
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}

        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => onEdit(publication)}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </Button>
            )}

            {onDelete && (
              <Button
                type="button"
                variant="destructive"
                disabled={disabled}
                onClick={() => onDelete(publication)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Delete
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
