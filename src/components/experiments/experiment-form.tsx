"use client";

import { useState } from "react";
import {
  experimentStatuses,
  type Experiment,
} from "./experiment-table";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export type NewExperiment = Pick<
  Experiment,
  | "Experiment_No"
  | "Name"
  | "Status"
  | "Date"
  | "Results"
  | "Lab_No"
  | "Project_Id"
>;

export type ExperimentProjectOption = {
  Project_Id: number;
  Title: string;
  Lab_No: number;
  Lab_Name: string;
};

type ExperimentFormProps = {
  projects: ExperimentProjectOption[];
  initialExperiment?: Experiment;
  onSubmit: (experiment: NewExperiment) => Promise<void>;
};

export default function ExperimentForm({
  projects,
  initialExperiment,
  onSubmit,
}: ExperimentFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(initialExperiment);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();

        if (isSaving) return;

        const form = new FormData(event.currentTarget);

        const Experiment_No = Number(form.get("Experiment_No"));
        const Name = String(form.get("Name") ?? "").trim();
        const Status = String(form.get("Status") ?? "");
        const Date = String(form.get("Date") ?? "");
        const Results = String(form.get("Results") ?? "").trim();
        const Project_Id = Number(form.get("Project_Id"));

        if (
          !Number.isInteger(Experiment_No) ||
          Experiment_No < 1 ||
          Experiment_No > 2147483647
        ) {
          setError("Enter a valid positive experiment number.");
          return;
        }

        if (!Name || Name.length > 255 || !Date) {
          setError("Enter a name of at most 255 characters and a date.");
          return;
        }

        if (!experimentStatuses.some((item) => item === Status)) {
          setError("Select a valid status.");
          return;
        }

        const project = projects.find(
          (item) => item.Project_Id === Project_Id,
        );

        if (!project) {
          setError("Select a valid project.");
          return;
        }

        setError("");
        setIsSaving(true);

        try {
          await onSubmit({
            Experiment_No,
            Name,
            Status,
            Date,
            Results,
            Project_Id,
            Lab_No: project.Lab_No,
          });
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not save experiment.",
          );
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <fieldset disabled={isSaving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="experiment-number">
            Experiment number
          </Label>

          <Input
            id="experiment-number"
            name="Experiment_No"
            type="number"
            min={1}
            max={2147483647}
            step={1}
            defaultValue={initialExperiment?.Experiment_No}
            readOnly={isEditing}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="experiment-name">Experiment name</Label>

          <Input
            id="experiment-name"
            name="Name"
            maxLength={255}
            defaultValue={initialExperiment?.Name}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="experiment-project">Project</Label>

          <select
            id="experiment-project"
            name="Project_Id"
            defaultValue={initialExperiment?.Project_Id ?? ""}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            required
          >
            <option value="" disabled>
              Select a project
            </option>

            {projects.map((project) => (
              <option
                key={project.Project_Id}
                value={project.Project_Id}
              >
                {project.Title} — {project.Lab_Name}
              </option>
            ))}
          </select>

          <p className="text-xs text-muted-foreground">
            The experiment uses the selected project's lab.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="experiment-status">Status</Label>

            <select
              id="experiment-status"
              name="Status"
              defaultValue={initialExperiment?.Status ?? "Queued"}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {initialExperiment &&
                !experimentStatuses.some(
                  (status) => status === initialExperiment.Status,
                ) && (
                  <option
                    value={initialExperiment.Status}
                    disabled
                  >
                    Select a supported status
                  </option>
                )}

              {experimentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="experiment-date">Date</Label>

            <Input
              id="experiment-date"
              name="Date"
              type="date"
              defaultValue={initialExperiment?.Date}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="experiment-results">Results</Label>

          <textarea
            id="experiment-results"
            name="Results"
            rows={4}
            defaultValue={initialExperiment?.Results}
            placeholder="Record results when they become available."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        {projects.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Create a project before adding an experiment.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={projects.length === 0}
        >
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update experiment"
              : "Create experiment"}
        </Button>
      </fieldset>
    </form>
  );
}
