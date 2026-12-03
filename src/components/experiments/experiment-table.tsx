import { Badge } from "../ui/badge";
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

export type ExperimentStatus = (typeof experimentStatuses)[number];

export type Experiment = {
  id: number;
  name: string;
  project: string;
  researcher: string;
  status: ExperimentStatus;
  date: string;
};

const statusStyles: Record<ExperimentStatus, string> = {
  Queued: "bg-violet-100 text-violet-700",
  Running: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
};

export default function ExperimentTable({
  experiments,
}: {
  experiments: Experiment[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Experiment</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Researcher</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {experiments.length > 0 ? (
          experiments.map((experiment) => (
            <TableRow key={experiment.id}>
              <TableCell className="font-medium">{experiment.name}</TableCell>

              <TableCell>{experiment.project}</TableCell>
              <TableCell>{experiment.researcher}</TableCell>

              <TableCell>
                <Badge
                  variant="secondary"
                  className={statusStyles[experiment.status]}
                >
                  {experiment.status}
                </Badge>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <time dateTime={experiment.date}>{experiment.date}</time>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={5}
              className="h-32 text-center text-muted-foreground"
            >
              No experiments found. Try another filter or create one.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
