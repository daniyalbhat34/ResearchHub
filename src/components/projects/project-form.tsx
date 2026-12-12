"use client";

import { useState } from "react";
import type { Project } from "./project-card";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export type NewProject = Pick<
  Project,
  "Project_Id" | "Title" | "Start_Date" | "Description" | "Lab_No"
>;

export type ProjectLabOption = {
  Lab_No: number;
  Name: string;
};

type ProjectFormProps = {
  labs: ProjectLabOption[];
  initialProject?: Project;
  onSubmit: (project: NewProject) => Promise<void>;
};

export default function ProjectForm({
  labs,
  initialProject,
  onSubmit,
}: ProjectFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(initialProject);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();

        if (isSaving) return;

        const form = new FormData(event.currentTarget);

        const Project_Id = Number(form.get("Project_Id"));
        const Title = String(form.get("Title") ?? "").trim();
        const Start_Date = String(form.get("Start_Date") ?? "");
        const Description = String(form.get("Description") ?? "").trim();
        const Lab_No = Number(form.get("Lab_No"));

        if (
          !Number.isInteger(Project_Id) ||
          Project_Id < 1 ||
          Project_Id > 2147483647
        ) {
          setError("Enter a valid positive project number.");
          return;
        }

        if (!Title || !Start_Date || !Description) {
          setError("Complete all fields.");
          return;
        }

        if (Title.length > 255) {
          setError("The title must be at most 255 characters.");
          return;
        }

        if (!labs.some((lab) => lab.Lab_No === Lab_No)) {
          setError("Select a valid lab.");
          return;
        }

        setError("");
        setIsSaving(true);

        try {
          await onSubmit({
            Project_Id,
            Title,
            Start_Date,
            Description,
            Lab_No,
          });
        } catch (error) {
          setError(
            error instanceof Error ? error.message : "Could not save project.",
          );
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <fieldset disabled={isSaving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="project-number">Project number</Label>

          <Input
            id="project-number"
            name="Project_Id"
            type="number"
            min={1}
            max={2147483647}
            step={1}
            defaultValue={initialProject?.Project_Id}
            readOnly={isEditing}
            required
          />

          {isEditing && (
            <p className="text-xs text-muted-foreground">
              The project number cannot be changed.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-title">Project title</Label>

          <Input
            id="project-title"
            name="Title"
            placeholder="For example, Traffic AI"
            maxLength={255}
            defaultValue={initialProject?.Title}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-start-date">Start date</Label>

          <Input
            id="project-start-date"
            name="Start_Date"
            type="date"
            defaultValue={initialProject?.Start_Date}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-lab">Lab</Label>

          <select
            id="project-lab"
            name="Lab_No"
            defaultValue={initialProject?.Lab_No ?? ""}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            required
          >
            <option value="" disabled>
              Select a lab
            </option>

            {labs.map((lab) => (
              <option key={lab.Lab_No} value={lab.Lab_No}>
                {lab.Name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-description">Description</Label>

          <textarea
            id="project-description"
            name="Description"
            placeholder="What will this project accomplish?"
            rows={4}
            defaultValue={initialProject?.Description}
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        {labs.length === 0 && (
          <p className="text-sm text-muted-foreground">
            A lab must be available before saving a project.
          </p>
        )}

        <Button type="submit" className="w-full" disabled={labs.length === 0}>
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update project"
              : "Create project"}
        </Button>
      </fieldset>
    </form>
  );
}
