"use client";

import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  publicationStatuses,
  type Publication,
  type PublicationStatus,
} from "./publication-card";

export type NewPublication = Omit<Publication, "id">;

function isPublicationStatus(value: string): value is PublicationStatus {
  return publicationStatuses.some((status) => status === value);
}

export default function PublicationForm({
  onSubmit,
}: {
  onSubmit: (publication: NewPublication) => void;
}) {
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const title = String(form.get("title") ?? "").trim();
        const authors = String(form.get("authors") ?? "").trim();
        const lab = String(form.get("lab") ?? "").trim();
        const yearText = String(form.get("year") ?? "");
        const year = Number(yearText);
        const status = String(form.get("status") ?? "");

        if (!title || !authors || !lab || !yearText) {
          setError("Complete all fields.");
          return;
        }

        if (!Number.isInteger(year) || year < 1900 || year > 2100) {
          setError("Enter a year between 1900 and 2100.");
          return;
        }

        if (!isPublicationStatus(status)) {
          setError("Select a valid status.");
          return;
        }

        onSubmit({ title, authors, lab, year, status });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="publication-title">Title</Label>
        <Input id="publication-title" name="title" maxLength={250} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="publication-authors">Authors</Label>
        <Input
          id="publication-authors"
          name="authors"
          placeholder="Separate names with commas"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="publication-lab">Lab</Label>
        <Input id="publication-lab" name="lab" required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="publication-year">Year</Label>
          <Input
            id="publication-year"
            name="year"
            type="number"
            min={1900}
            max={2100}
            step={1}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="publication-status">Status</Label>

          <select
            id="publication-status"
            name="status"
            defaultValue="Draft"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {publicationStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full">
        Save publication
      </Button>
    </form>
  );
}
