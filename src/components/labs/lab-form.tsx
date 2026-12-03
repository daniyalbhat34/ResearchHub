"use client";

import { useState } from "react";
import type { Lab } from "./lab-card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type NewLab = Omit<Lab, "id">;

export default function LabForm({
  onSubmit,
}: {
  onSubmit: (lab: NewLab) => void;
}) {
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const name = String(form.get("name") ?? "").trim();
        const department = String(form.get("department") ?? "").trim();
        const lead = String(form.get("lead") ?? "").trim();
        const description = String(form.get("description") ?? "").trim();

        if (!name || !department || !lead || !description) {
          setError("Complete all fields.");
          return;
        }

        onSubmit({
          name,
          department,
          lead,
          description,
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="lab-name">Lab name</Label>
        <Input id="lab-name" name="name" maxLength={150} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-department">Department</Label>
        <Input id="lab-department" name="department" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-lead">Lab lead</Label>
        <Input id="lab-lead" name="lead" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lab-description">Description</Label>

        <textarea
          id="lab-description"
          name="description"
          rows={3}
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
