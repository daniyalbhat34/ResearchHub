"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";

import ExperimentTable, {
  experimentStatuses,
  type Experiment,
} from "../../../components/experiments/experiment-table";
import ExperimentForm, {
  type NewExperiment,
} from "../../../components/experiments/experiment-form";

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

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState(initialExperiments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  const filteredExperiments = experiments.filter((experiment) => {
    const matchesSearch =
      `${experiment.name} ${experiment.project} ${experiment.researcher}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || experiment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function handleCreateExperiment(experiment: NewExperiment) {
    setExperiments((current) => [
      {
        ...experiment,
        id: Math.max(0, ...current.map((item) => item.id)) + 1,
      },
      ...current,
    ]);

    setIsOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Experiments</h1>

          <p className="mt-2 text-muted-foreground">
            Track experiments and their progress across your projects.
          </p>
        </div>

        <Button onClick={() => setIsOpen(true)}>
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

          {experimentStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent>
          <ExperimentTable experiments={filteredExperiments} />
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

          {isOpen && <ExperimentForm onSubmit={handleCreateExperiment} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
