"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import PublicationCard, {
  publicationStatuses,
  type Publication,
} from "../../../components/publications/publication-card";
import PublicationForm, {
  type NewPublication,
} from "../../../components/publications/publication-form";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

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
];

export default function PublicationsPage() {
  const [publications, setPublications] = useState(initialPublications);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  const filteredPublications = publications.filter((publication) => {
    const matchesSearch =
      `${publication.title} ${publication.authors} ${publication.lab} ${publication.year}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || publication.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function handleCreatePublication(publication: NewPublication) {
    setPublications((current) => [
      {
        ...publication,
        id: Math.max(0, ...current.map((item) => item.id)) + 1,
      },
      ...current,
    ]);

    setIsOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publications</h1>
          <p className="mt-2 text-muted-foreground">
            Organize research publications across your labs.
          </p>
        </div>

        <Button onClick={() => setIsOpen(true)}>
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
          {publicationStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {filteredPublications.length > 0 ? (
        <div className="space-y-4">
          {filteredPublications.map((publication) => (
            <PublicationCard key={publication.id} publication={publication} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          No publications found.
        </p>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a publication</DialogTitle>
            <DialogDescription>
              Enter the publication details.
            </DialogDescription>
          </DialogHeader>

          {isOpen && <PublicationForm onSubmit={handleCreatePublication} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
