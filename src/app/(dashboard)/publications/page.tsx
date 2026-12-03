"use client";

import { useState } from "react";
import { BookOpen, Plus, Search } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";

const statuses = ["Draft", "Submitted", "Published"] as const;

type PublicationStatus = (typeof statuses)[number];

type Publication = {
  id: number;
  title: string;
  authors: string;
  year: number;
  lab: string;
  status: PublicationStatus;
};

const statusStyles: Record<PublicationStatus, string> = {
  Draft: "bg-violet-100 text-violet-700",
  Submitted: "bg-blue-100 text-blue-700",
  Published: "bg-green-100 text-green-700",
};

const initialPublications: Publication[] = [
  {
    id: 1,
    title: "Traffic Flow Prediction with Computer Vision",
    authors: "Daniyal Bhat, Ali Ahmed",
    year: 2026,
    lab: "AI Systems Lab",
    status: "Draft",
  },
  {
    id: 2,
    title: "Forecasting Energy Demand on University Campuses",
    authors: "Sara Khan",
    year: 2026,
    lab: "Sustainable Energy Lab",
    status: "Submitted",
  },
  {
    id: 3,
    title: "Semantic Discovery of Research Papers",
    authors: "Ali Ahmed, Fatima Rehman",
    year: 2025,
    lab: "AI Systems Lab",
    status: "Published",
  },
];

function isPublicationStatus(value: string): value is PublicationStatus {
  return statuses.some((status) => status === value);
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState(initialPublications);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");

  const filteredPublications = publications.filter((publication) => {
    const matchesSearch =
      `${publication.title} ${publication.authors} ${publication.lab} ${publication.year}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || publication.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publications</h1>

          <p className="mt-2 text-muted-foreground">
            Organize research publications across your labs.
          </p>
        </div>

        <Button
          onClick={() => {
            setError("");
            setIsOpen(true);
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Publication
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search publications"
            placeholder="Search titles, authors, labs, or years..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter publications by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All statuses</option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {filteredPublications.length > 0 ? (
        <div className="space-y-4">
          {filteredPublications.map((publication) => (
            <Card key={publication.id}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                    <BookOpen className="size-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-lg">
                      {publication.title}
                    </CardTitle>

                    <p className="mt-2 text-sm text-muted-foreground">
                      {publication.authors}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>{publication.lab}</span>

                  <span className="text-muted-foreground">
                    {publication.year}
                  </span>

                  <Badge
                    variant="secondary"
                    className={statusStyles[publication.status]}
                  >
                    {publication.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No publications found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or add a publication.
          </p>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a publication</DialogTitle>

            <DialogDescription>
              Enter the publication details.
            </DialogDescription>
          </DialogHeader>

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

              setPublications((current) => [
                {
                  id:
                    Math.max(
                      0,
                      ...current.map((publication) => publication.id),
                    ) + 1,
                  title,
                  authors,
                  year,
                  lab,
                  status,
                },
                ...current,
              ]);

              setIsOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="publication-title">Title</Label>
              <Input
                id="publication-title"
                name="title"
                maxLength={250}
                required
              />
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
                  {statuses.map((status) => (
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
        </DialogContent>
      </Dialog>
    </div>
  );
}
