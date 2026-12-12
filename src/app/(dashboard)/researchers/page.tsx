"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";

import ResearcherCard, {
  type Researcher,
  type ResearcherLab,
} from "../../../components/researchers/researcher-card";

import ResearcherForm, {
  type ResearcherFormData,
} from "../../../components/researchers/researcher-form";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

export default function ResearchersPage() {
  const [researchers, setResearchers] = useState<Researcher[]>([]);
  const [labs, setLabs] = useState<ResearcherLab[]>([]);

  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("All");

  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingResearcher, setEditingResearcher] = useState<Researcher | null>(
    null,
  );

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [researcherResponse, labResponse] = await Promise.all([
        fetch("/api/researchers", { cache: "no-store" }),
        fetch("/api/labs", { cache: "no-store" }),
      ]);

      if (!researcherResponse.ok) {
        throw new Error("Could not load researchers.");
      }

      if (!labResponse.ok) {
        throw new Error("Could not load labs.");
      }

      const researcherData: Researcher[] = await researcherResponse.json();

      const labData: ResearcherLab[] = await labResponse.json();

      setResearchers(researcherData);
      setLabs(labData);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not load data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function handleCreate() {
    setEditingResearcher(null);
    setDialogOpen(true);
  }

  function handleEdit(researcher: Researcher) {
    setEditingResearcher(researcher);
    setDialogOpen(true);
  }

  function handleClose() {
    setDialogOpen(false);
    setEditingResearcher(null);
  }

  async function handleSave(data: ResearcherFormData) {
    const response = await fetch("/api/researchers", {
      method: editingResearcher ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);

      throw new Error(result?.error ?? "Could not save researcher.");
    }

    handleClose();

    await loadData();
  }

  async function handleDelete(researcher: Researcher) {
    const confirmed = window.confirm(
      `Are you sure you want to delete \${researcher.Name}? This will remove their lab, project, experiment, and publication assignments.`,
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch("/api/researchers", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Id: researcher.Id,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(result?.error ?? "Could not delete researcher.");
      }

      setResearchers((previous) =>
        previous.filter((item) => item.Id !== researcher.Id),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not delete researcher.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const positions = Array.from(
    new Set(researchers.map((researcher) => researcher.Position)),
  ).sort();

  const filteredResearchers = researchers.filter((researcher) => {
    const searchableText = [
      researcher.Name,
      researcher.Email,
      researcher.Position,
      ...researcher.Labs.flatMap((lab) => [lab.Name, lab.Department]),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search.trim().toLowerCase());

    const matchesPosition =
      positionFilter === "All" || researcher.Position === positionFilter;

    return matchesSearch && matchesPosition;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Researchers</h1>

          <p className="mt-2 text-muted-foreground">
            Manage researchers and their research labs.
          </p>
        </div>

        <Button onClick={handleCreate} disabled={isLoading || isDeleting}>
          <Plus className="size-4" />
          New Researcher
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search researchers"
            placeholder="Search names, emails, labs, or departments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter researchers by position"
          value={positionFilter}
          onChange={(event) => setPositionFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All positions</option>

          {positions.map((position) => (
            <option key={position} value={position}>
              {position}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-3">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>

          <Button variant="outline" size="sm" onClick={() => void loadData()}>
            Refresh
          </Button>
        </div>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading researchers...
        </p>
      ) : (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {filteredResearchers.length} researchers found
          </p>

          {filteredResearchers.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredResearchers.map((researcher) => (
                <ResearcherCard
                  key={researcher.Id}
                  researcher={researcher}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  disabled={isDeleting}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <h2 className="font-semibold">No researchers found</h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Try another search or position filter.
              </p>
            </div>
          )}
        </>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingResearcher ? "Edit Researcher" : "New Researcher"}
            </DialogTitle>

            <DialogDescription>
              Enter researcher information and assign research labs.
            </DialogDescription>
          </DialogHeader>

          {dialogOpen && (
            <ResearcherForm
              key={editingResearcher?.Id ?? "new"}
              researcher={editingResearcher}
              labs={labs}
              onSubmit={handleSave}
              onCancel={handleClose}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
