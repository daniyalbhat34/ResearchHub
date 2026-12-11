"use client";

import { useState } from "react";
import type { Lab } from "./lab-card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type NewLab = Lab;

type LabFormProps = {
  onSubmit: (lab: NewLab) => Promise<void>;
  initialLab?: Lab;
};

export default function LabForm({ onSubmit, initialLab }: LabFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(initialLab);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (isSaving) return;

        const form = new FormData(event.currentTarget);
        const numberText = String(form.get("Lab_No") ?? "").trim();
        const Lab_No = Number(numberText);
        const Name = String(form.get("Name") ?? "").trim();
        const Department = String(form.get("Department") ?? "").trim();
        const Location = String(form.get("Location") ?? "").trim();

        if (
          !numberText ||
          !Number.isSafeInteger(Lab_No) ||
          Lab_No < 1 ||
          Lab_No > 2147483647
        ) {
          setError("Enter a positive lab number within the integer range.");
          return;
        }

        if (!Name || !Department || !Location) {
          setError("Complete all fields.");
          return;
        }
        if (
          Name.length > 100 ||
          Department.length > 100 ||
          Location.length > 255
        ) {
          setError("One or more fields exceed the allowed length.");
          return;
        }

        setError("");
        setIsSaving(true);

        try {
          await onSubmit({
            Lab_No,
            Name,
            Department,
            Location,
          });
        } catch (error) {
          setError(
            error instanceof Error ? error.message : "Could not create lab.",
          );
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <fieldset disabled={isSaving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="lab-number">Lab number</Label>
          <Input
            id="lab-number"
            name="Lab_No"
            type="number"
            min={1}
            max={2147483647}
            defaultValue={initialLab?.Lab_No}
            readOnly={isEditing}
            required
          />
          {isEditing && (
            <p className="text-xs text-muted-foreground">
              The lab number cannot be changed.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-name">Lab name</Label>
          <Input
            id="lab-name"
            name="Name"
            maxLength={100}
            defaultValue={initialLab?.Name}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-department">Department</Label>
          <Input
            id="lab-department"
            name="Department"
            maxLength={100}
            defaultValue={initialLab?.Department}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-location">Location</Label>
          <Input
            id="lab-location"
            name="Location"
            maxLength={255}
            defaultValue={initialLab?.Location}
            required
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full">
          {isSaving ? "Saving..." : isEditing ? "Update lab" : "Create lab"}
        </Button>
      </fieldset>
    </form>
  );
}
