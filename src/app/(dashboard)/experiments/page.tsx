"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import ExperimentTable, {
  experimentStatuses,
  type Experiment,
} from "../../../components/experiments/experiment-table";
import ExperimentForm, {
  type NewExperiment,
  type ExperimentProjectOption,
  type ResearcherOption,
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

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [projects, setProjects] = useState<ExperimentProjectOption[]>([]);
  const [researchers, setResearchers] = useState<ResearcherOption[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  const [editingExperiment, setEditingExperiment] = useState<Experiment | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [experimentsResponse, projectsResponse, userResponse] =
          await Promise.all([
            fetch("/api/experiments"),
            fetch("/api/projects"),
            fetch("/api/me"),
          ]);

        if (
          !experimentsResponse.ok ||
          !projectsResponse.ok ||
          !userResponse.ok
        ) {
          throw new Error("Could not load experiment data.");
        }

        const experimentData: Experiment[] = await experimentsResponse.json();

        const projectData: ExperimentProjectOption[] =
          await projectsResponse.json();

        const userData = await userResponse.json();

        if (userData.platformRole === "admin") {
          const researchersResponse = await fetch("/api/researchers");

          if (!researchersResponse.ok) {
            throw new Error("Could not load researcher options.");
          }

          const researcherData: ResearcherOption[] =
            await researchersResponse.json();

          setResearchers(researcherData);
        }

        setExperiments(experimentData);
        setProjects(projectData);
        setCanManage(userData.platformRole === "admin");
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load experiment data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredExperiments = experiments.filter((experiment) => {
    const matchesSearch = `${experiment.Name} ${experiment.Project_Title} ${
      experiment.Lab_Name
    } ${experiment.Researchers ?? ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || experiment.Status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  async function handleSaveExperiment(
    experiment: NewExperiment,
  ): Promise<void> {
    const isEditing = editingExperiment !== null;

    if (
      !isEditing &&
      experiments.some(
        (item) => item.Experiment_No === experiment.Experiment_No,
      )
    ) {
      throw new Error("An experiment with this number already exists.");
    }

    const url = "/api/experiments";

    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(experiment),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not save experiment.");
    }

    const savedExperiment: Experiment = data;

    setExperiments((current) =>
      isEditing
        ? current.map((item) =>
            item.Experiment_No === savedExperiment.Experiment_No
              ? savedExperiment
              : item,
          )
        : [savedExperiment, ...current],
    );

    setIsOpen(false);
    setEditingExperiment(null);
  }

  async function handleDeleteExperiment(experiment: Experiment): Promise<void> {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `Delete "${experiment.Name}", its researcher assignments, ` +
        "and its equipment links? Researcher and equipment records " +
        "will remain. This cannot be undone.",
    );

    if (!confirmed) return;

    setError("");
    setDeletingId(experiment.Experiment_No);

    try {
      const response = await fetch("/api/experiments", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Experiment_No: experiment.Experiment_No,
        }),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(data.error ?? "Could not delete experiment.");
      }

      setExperiments((current) =>
        current.filter(
          (item) => item.Experiment_No !== experiment.Experiment_No,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not delete experiment.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Experiments</h1>

          <p className="mt-2 text-muted-foreground">
            Track experiments and results across your projects.
          </p>
        </div>

        {canManage && (
          <Button
            disabled={projects.length === 0}
            onClick={() => {
              setEditingExperiment(null);
              setIsOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            New Experiment
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search experiments"
            placeholder="Search experiments, projects, labs, or researchers..."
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

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {deletingId !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          Deleting experiment...
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading experiments...
        </p>
      ) : !error || experiments.length > 0 ? (
        <Card>
          <CardContent>
            <ExperimentTable
              experiments={filteredExperiments}
              disabled={deletingId !== null}
              onEdit={
                canManage
                  ? (experiment) => {
                      setEditingExperiment(experiment);
                      setIsOpen(true);
                    }
                  : undefined
              }
              onDelete={
                canManage
                  ? (experiment) => {
                      void handleDeleteExperiment(experiment);
                    }
                  : undefined
              }
            />
          </CardContent>
        </Card>
      ) : null}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);

          if (!open) {
            setEditingExperiment(null);
          }
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingExperiment ? "Edit experiment" : "Create an experiment"}
            </DialogTitle>

            <DialogDescription>
              Select a project and enter the experiment details.
            </DialogDescription>
          </DialogHeader>

          {isOpen && (
            <ExperimentForm
              key={editingExperiment?.Experiment_No ?? "new"}
              projects={projects}
              researchers={researchers}
              initialExperiment={editingExperiment ?? undefined}
              onSubmit={handleSaveExperiment}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
