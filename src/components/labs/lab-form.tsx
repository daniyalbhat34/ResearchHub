"use client";

import { useState, type SubmitEvent } from "react";

import type { Lab } from "./lab-card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type NewLab = Pick<Lab, "name" | "department" | "description" | "lead">;

export default function LabForm({
  onSubmit,
}: {
  onSubmit: (lab: NewLab) => void;
}) {
  const [error, setError] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const lab: NewLab = {
      name: String(form.get("name") ?? "").trim(),
      department: String(form.get("department") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      lead: String(form.get("lead") ?? "").trim(),
    };

    if (Object.values(lab).some((value) => !value)) {
      setError("Please complete all fields.");
      return;
    }

    onSubmit(lab);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="lab-name">Lab name</Label>
        <Input
          id="lab-name"
          name="name"
          placeholder="AI Systems Lab"
          maxLength={150}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-department">Department</Label>
        <Input
          id="lab-department"
          name="department"
          placeholder="Computer Science"
          maxLength={150}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-lead">Lab lead</Label>
        <Input
          id="lab-lead"
          name="lead"
          placeholder="Lead researcher's name"
          maxLength={150}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-description">Description</Label>
        <textarea
          id="lab-description"
          name="description"
          rows={4}
          maxLength={2000}
          required
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full">
        Create lab
      </Button>
    </form>
  );
}
