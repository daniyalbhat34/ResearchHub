import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

export const experimentStatuses = [
  "Queued",
  "Running",
  "Completed",
  "Failed",
] as const;

export type Experiment = {
  Experiment_No: number;
  Name: string;
  Status: string;
  Date: string;
  Results: string;
  Lab_No: number;
  Project_Id: number;
  Project_Title: string;
  Lab_Name: string;
  Researchers: string;
};

const statusStyles: Record<string, string> = {
  Queued: "bg-violet-100 text-violet-700",
  Running: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
};

type ExperimentTableProps = {
  experiments: Experiment[];
  onEdit?: (experiment: Experiment) => void;
  onDelete?: (experiment: Experiment) => void;
  disabled?: boolean;
};

export default function ExperimentTable({
  experiments,
  onEdit,
  onDelete,
  disabled = false,
}: ExperimentTableProps) {
  const showActions = Boolean(onEdit || onDelete);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Experiment</TableHead>
          <TableHead>Project / Lab</TableHead>
          <TableHead>Researchers</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Results</TableHead>
          {showActions && <TableHead>Actions</TableHead>}
        </TableRow>
      </TableHeader>

      <TableBody>
        {experiments.length > 0 ? (
          experiments.map((experiment) => (
            <TableRow key={experiment.Experiment_No}>
              <TableCell>
                <p className="font-medium">{experiment.Name}</p>

                <p className="text-xs text-muted-foreground">
                  #{experiment.Experiment_No}
                </p>
              </TableCell>

              <TableCell>
                <p>{experiment.Project_Title}</p>

                <p className="text-xs text-muted-foreground">
                  {experiment.Lab_Name}
                </p>
              </TableCell>

              <TableCell>
                {experiment.Researchers || "Unassigned"}
              </TableCell>

              <TableCell>
                <Badge
                  variant="secondary"
                  className={statusStyles[experiment.Status]}
                >
                  {experiment.Status}
                </Badge>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <time dateTime={experiment.Date}>
                  {experiment.Date}
                </time>
              </TableCell>

              <TableCell>
                <p className="max-w-xs whitespace-pre-wrap break-words">
                  {experiment.Results || "No results recorded"}
                </p>
              </TableCell>

              {showActions && (
                <TableCell>
                  <div className="flex gap-2">
                    {onEdit && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={disabled}
                        aria-label={`Edit ${experiment.Name}`}
                        onClick={() => onEdit(experiment)}
                      >
                        <Pencil
                          className="size-4"
                          aria-hidden="true"
                        />
                      </Button>
                    )}

                    {onDelete && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        disabled={disabled}
                        aria-label={`Delete ${experiment.Name}`}
                        onClick={() => onDelete(experiment)}
                      >
                        <Trash2
                          className="size-4"
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={showActions ? 7 : 6}
              className="h-32 text-center text-muted-foreground"
            >
              No experiments found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}