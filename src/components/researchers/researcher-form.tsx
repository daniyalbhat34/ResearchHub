"use client";

import { useState } from "react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import type { Researcher, ResearcherLab } from "./researcher-card";

export type ResearcherFormData = {
  Id: number;
  Name: string;
  Email: string;
  Address: string;
  Position: string;
  Lab_Nos: number[];
};

type ResearcherFormProps = {
  researcher: Researcher | null;
  labs: ResearcherLab[];
  onSubmit: (data: ResearcherFormData) => Promise<void>;
  onCancel: () => void;
};

export default function ResearcherForm({
  researcher,
  labs,
  onSubmit,
  onCancel,
}: ResearcherFormProps) {
  const [id, setId] = useState(researcher?.Id.toString() ?? "");
  const [name, setName] = useState(researcher?.Name ?? "");
  const [email, setEmail] = useState(researcher?.Email ?? "");
  const [address, setAddress] = useState(researcher?.Address ?? "");
  const [position, setPosition] = useState(researcher?.Position ?? "");

  const [selectedLabs, setSelectedLabs] = useState<number[]>(
    researcher?.Labs.map((lab) => lab.Lab_No) ?? [],
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggleLab(labNo: number) {
    setSelectedLabs((previous) =>
      previous.includes(labNo)
        ? previous.filter((number) => number !== labNo)
        : [...previous, labNo],
    );
  }

  async function handleSubmit() {
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit({
        Id: Number(id),
        Name: name.trim(),
        Email: email.trim(),
        Address: address.trim(),
        Position: position.trim(),
        Lab_Nos: selectedLabs,
      });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save researcher.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="researcher-id">Researcher ID</Label>

          <Input
            id="researcher-id"
            type="number"
            min={1}
            max={2147483647}
            placeholder="101"
            value={id}
            onChange={(event) => setId(event.target.value)}
            disabled={researcher !== null || isSubmitting}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="researcher-position">Position</Label>

          <Input
            id="researcher-position"
            placeholder="Professor"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="researcher-name">Full Name</Label>

        <Input
          id="researcher-name"
          placeholder="John Smith"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="researcher-email">Email</Label>

        <Input
          id="researcher-email"
          type="email"
          placeholder="john@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="researcher-address">Address</Label>

        <Input
          id="researcher-address"
          placeholder="Riverside, CA"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Assign Research Labs</legend>

        <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border p-2">
          {labs.length > 0 ? (
            labs.map((lab) => (
              <label
                key={lab.Lab_No}
                className="flex cursor-pointer items-center gap-3 rounded-md p-3 hover:bg-muted"
              >
                <input
                  type="checkbox"
                  checked={selectedLabs.includes(lab.Lab_No)}
                  onChange={() => toggleLab(lab.Lab_No)}
                  disabled={isSubmitting}
                  className="size-4 accent-violet-600"
                />

                <div>
                  <p className="text-sm font-medium">{lab.Name}</p>

                  <p className="text-xs text-muted-foreground">
                    {lab.Department}
                  </p>
                </div>
              </label>
            ))
          ) : (
            <p className="p-3 text-sm text-muted-foreground">
              No labs available.
            </p>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          {selectedLabs.length} labs selected
        </p>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : researcher
              ? "Save Changes"
              : "Create Researcher"}
        </Button>
      </div>
    </form>
  );
}
