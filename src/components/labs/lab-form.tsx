"use client";

import { useState } from "react";
import type { Lab } from "./lab-card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type NewLab = Lab;

type LabFormProps = {
  onSubmit: (lab: NewLab) => Promise<void>;
};

export default function LabForm({ onSubmit }: LabFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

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
        const Department = String(
          form.get("Department") ?? "",
        ).trim();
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
            error instanceof Error
              ? error.message
              : "Could not create lab.",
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
            step={1}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-name">Lab name</Label>
          <Input
            id="lab-name"
            name="Name"
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-department">Department</Label>
          <Input
            id="lab-department"
            name="Department"
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lab-location">Location</Label>
          <Input
            id="lab-location"
            name="Location"
            maxLength={255}
            required
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full">
          {isSaving ? "Creating..." : "Create lab"}
        </Button>
      </fieldset>
    </form>
  );
}
