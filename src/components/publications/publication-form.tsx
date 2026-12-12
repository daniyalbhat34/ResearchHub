"use client";

import { useState } from "react";
import type { Publication } from "./publication-card";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export type NewPublication = Pick<
  Publication,
  "Publication_No" | "Title" | "Year" | "Url" | "Project_Id" | "Author_Ids"
>;

export type PublicationProjectOption = {
  Project_Id: number;
  Title: string;
  Lab_Name: string;
};

export type AuthorOption = {
  Id: number;
  Name: string;
  Email?: string;
};

type PublicationFormProps = {
  projects: PublicationProjectOption[];
  researchers: AuthorOption[];
  initialPublication?: Publication;
  onSubmit: (publication: NewPublication) => Promise<void>;
};

export default function PublicationForm({
  projects,
  researchers,
  initialPublication,
  onSubmit,
}: PublicationFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(initialPublication);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();

        if (isSaving) return;

        const form = new FormData(event.currentTarget);

        const Publication_No = Number(form.get("Publication_No"));
        const Title = String(form.get("Title") ?? "").trim();
        const Year = Number(form.get("Year"));
        const Url = String(form.get("Url") ?? "").trim();
        const Project_Id = Number(form.get("Project_Id"));

        const Author_Ids = form
          .getAll("Author_Ids")
          .map((value) => Number(value));

        if (
          !Number.isInteger(Publication_No) ||
          Publication_No < 1 ||
          Publication_No > 2147483647
        ) {
          setError("Enter a valid positive publication number.");
          return;
        }

        if (!Title || Title.length > 255) {
          setError("Enter a title of at most 255 characters.");
          return;
        }

        if (!Number.isInteger(Year) || Year < 1 || Year > 9999) {
          setError("Enter a year between 1 and 9999.");
          return;
        }

        if (!Url || Url.length > 255) {
          setError("Enter a URL of at most 255 characters.");
          return;
        }

        try {
          const parsed = new URL(Url);

          if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
            throw new Error("Unsupported URL.");
          }
        } catch {
          setError("Enter a valid HTTP or HTTPS URL.");
          return;
        }

        if (!projects.some((project) => project.Project_Id === Project_Id)) {
          setError("Select a valid project.");
          return;
        }

        if (Author_Ids.length === 0 || Author_Ids.length > 100) {
          setError("Select between 1 and 100 authors.");
          return;
        }

        if (
          !Author_Ids.every((id) =>
            researchers.some((researcher) => researcher.Id === id),
          )
        ) {
          setError("Select valid researchers.");
          return;
        }

        setError("");
        setIsSaving(true);

        try {
          await onSubmit({
            Publication_No,
            Title,
            Year,
            Url,
            Project_Id,
            Author_Ids,
          });
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not save publication.",
          );
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <fieldset disabled={isSaving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="publication-number">Publication number</Label>

          <Input
            id="publication-number"
            name="Publication_No"
            type="number"
            min={1}
            max={2147483647}
            step={1}
            defaultValue={initialPublication?.Publication_No}
            readOnly={isEditing}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="publication-title">Title</Label>

          <Input
            id="publication-title"
            name="Title"
            maxLength={255}
            defaultValue={initialPublication?.Title}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="publication-year">Year</Label>

          <Input
            id="publication-year"
            name="Year"
            type="number"
            min={1}
            max={9999}
            step={1}
            defaultValue={initialPublication?.Year}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="publication-url">Publication URL</Label>

          <Input
            id="publication-url"
            name="Url"
            type="url"
            placeholder="https://..."
            maxLength={255}
            defaultValue={initialPublication?.Url}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="publication-project">Project</Label>

          <select
            id="publication-project"
            name="Project_Id"
            defaultValue={initialPublication?.Project_Id ?? ""}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            required
          >
            <option value="" disabled>
              Select a project
            </option>

            {projects.map((project) => (
              <option key={project.Project_Id} value={project.Project_Id}>
                {project.Title} — {project.Lab_Name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Authors</legend>

          <div className="max-h-40 space-y-3 overflow-y-auto rounded-md border p-3">
            {researchers.length > 0 ? (
              researchers.map((researcher) => (
                <label
                  key={researcher.Id}
                  className="flex cursor-pointer items-start gap-3 text-sm"
                >
                  <input
                    type="checkbox"
                    name="Author_Ids"
                    value={researcher.Id}
                    defaultChecked={
                      initialPublication?.Author_Ids?.includes(researcher.Id) ??
                      false
                    }
                    className="mt-1 size-4 accent-violet-600"
                  />

                  <span>
                    <span className="font-medium">{researcher.Name}</span>

                    {researcher.Email && (
                      <span className="block text-xs text-muted-foreground">
                        {researcher.Email}
                      </span>
                    )}
                  </span>
                </label>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Add researcher profiles before assigning authors.
              </p>
            )}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={projects.length === 0 || researchers.length === 0}
        >
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update publication"
              : "Create publication"}
        </Button>
      </fieldset>
    </form>
  );
}
