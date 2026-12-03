"use client";

import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

import {
  experimentStatuses,
  type Experiment,
  type ExperimentStatus,
} from "./experiment-table";

export type NewExperiment = Omit<Experiment, "id">;

function isExperimentStatus(value: string): value is ExperimentStatus {
  return experimentStatuses.some((status) => status === value);
}

export default function ExperimentForm({
  onSubmit,
}: {
  onSubmit: (experiment: NewExperiment) => void;
}) {
  const [error, setError] = useState("");

  return (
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

        onSubmit({
          name,
          project,
          researcher,
          status,
          date,
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="experiment-name">Experiment name</Label>
        <Input id="experiment-name" name="name" maxLength={150} required />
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
            {experimentStatuses.map((status) => (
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
  );
}
