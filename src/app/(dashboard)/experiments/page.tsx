"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";

const statuses = ["Queued", "Running", "Completed", "Failed"] as const;

type ExperimentStatus = (typeof statuses)[number];

type Experiment = {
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

const initialExperiments: Experiment[] = [
  {
    id: 1,
    name: "Vehicle Detection Benchmark",
    project: "Traffic AI",
    researcher: "Daniyal Bhat",
    status: "Running",
    date: "2026-12-01",
  },
  {
    id: 2,
    name: "Energy Forecast Baseline",
    project: "Campus Energy Forecasting",
    researcher: "Sara Khan",
    status: "Completed",
    date: "2026-12-02",
  },
  {
    id: 3,
    name: "Paper Retrieval Evaluation",
    project: "Research Discovery",
    researcher: "Ali Ahmed",
    status: "Queued",
    date: "2026-12-03",
  },
];

function isExperimentStatus(value: string): value is ExperimentStatus {
  return statuses.some((status) => status === value);
}

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState(initialExperiments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");

  const filteredExperiments = experiments.filter((experiment) => {
    const matchesSearch =
      `${experiment.name} ${experiment.project} ${experiment.researcher}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || experiment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Experiments</h1>

          <p className="mt-2 text-muted-foreground">
            Track experiments and their progress across your projects.
          </p>
        </div>

        <Button
          onClick={() => {
            setError("");
            setIsOpen(true);
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          New Experiment
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search experiments"
            placeholder="Search experiments, projects, or researchers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter experiments by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All statuses</option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent>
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
              {filteredExperiments.length > 0 ? (
                filteredExperiments.map((experiment) => (
                  <TableRow key={experiment.id}>
                    <TableCell className="font-medium">
                      {experiment.name}
                    </TableCell>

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
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create an experiment</DialogTitle>

            <DialogDescription>
              Enter the experiment details and its current status.
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();

              const form = new FormData(event.currentTarget);

              const name = String(form.get("name") ?? "").trim();
              const project = String(form.get("project") ?? "").trim();
              const researcher = String(form.get("researcher") ?? "").trim();
              const status = String(form.get("status") ?? "");
              const date = String(form.get("date") ?? "");

              if (!name || !project || !researcher || !date) {
                setError("Complete all fields.");
                return;
              }

              if (!isExperimentStatus(status)) {
                setError("Select a valid status.");
                return;
              }

              setExperiments((current) => [
                {
                  id:
                    Math.max(0, ...current.map((experiment) => experiment.id)) +
                    1,
                  name,
                  project,
                  researcher,
                  status,
                  date,
                },
                ...current,
              ]);

              setIsOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="experiment-name">Experiment name</Label>
              <Input
                id="experiment-name"
                name="name"
                maxLength={150}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experiment-project">Project</Label>
              <Input id="experiment-project" name="project" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experiment-researcher">Researcher</Label>
              <Input id="experiment-researcher" name="researcher" required />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="experiment-status">Status</Label>

                <select
                  id="experiment-status"
                  name="status"
                  defaultValue="Queued"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experiment-date">Date</Label>
                <Input id="experiment-date" name="date" type="date" required />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full">
              Create experiment
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
