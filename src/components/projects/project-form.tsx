"use client";

import { useState, type SubmitEvent } from "react";

import type { Project } from "./project-card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type NewProject = Pick<Project, "title" | "description" | "status">;

type ProjectFormProps = {
  onSubmit: (project: NewProject) => void;
};

export default function ProjectForm({ onSubmit }: ProjectFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Project["status"]>("Planning");
  const [error, setError] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || !description.trim()) {
      setError("Enter a project title and description.");
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      status,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="project-title">Project title</Label>

        <Input
          id="project-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="For example, Traffic AI"
          maxLength={150}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-description">Description</Label>

        <textarea
          id="project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What will this project accomplish?"
          rows={4}
          maxLength={2000}
          required
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-status">Status</Label>

        <select
          id="project-status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as Project["status"])
          }
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="Planning">Planning</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full">
        Create project
      </Button>
    </form>
  );
}
