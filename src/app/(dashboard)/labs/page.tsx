"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import LabCard, { type Lab } from "../../../components/labs/lab-card";
import LabForm, { type NewLab } from "../../../components/labs/lab-form";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";

export default function LabsPage() {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<Lab | null>(null);
  const [deletingLabNo, setDeletingLabNo] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLabs() {
      try {
        const response = await fetch("/api/labs");

        if (!response.ok) {
          throw new Error("Could not load labs.");
        }

        const data: Lab[] = await response.json();
        setLabs(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Could not load labs.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadLabs();
  }, []);

  const filteredLabs = labs.filter((lab) =>
    `${lab.Name} ${lab.Department} ${lab.Location} ${lab.Lab_No}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  async function handleCreateLab(lab: NewLab): Promise<void> {
    const alreadyExists = labs.some(
      (existingLab) => existingLab.Lab_No === lab.Lab_No,
    );

    if (alreadyExists) {
      throw new Error("A lab with this number already exists.");
    }

    const response = await fetch("/api/labs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(lab),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not create lab.");
    }

    const savedLab: Lab = data;

    setLabs((current) => [savedLab, ...current]);
    setIsOpen(false);
  }

  async function handleUpdateLab(lab: NewLab): Promise<void> {
    const response = await fetch("/api/labs", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(lab),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not update lab.");
    }

    const savedLab: Lab = data;

    setLabs((current) =>
      current.map((item) =>
        item.Lab_No === savedLab.Lab_No ? savedLab : item,
      ),
    );

    setEditingLab(null);
  }

  async function handleDeleteLab(lab: Lab): Promise<void> {
    if (deletingLabNo !== null) return;

    const confirmed = window.confirm(
      `Delete "${lab.Name}"? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setDeletingLabNo(lab.Lab_No);

    try {
      const response = await fetch("/api/labs", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Lab_No: lab.Lab_No,
        }),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(data.error ?? "Could not delete lab.");
      }

      setLabs((current) =>
        current.filter((item) => item.Lab_No !== lab.Lab_No),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not delete lab.",
      );
    } finally {
      setDeletingLabNo(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Labs</h1>

          <p className="mt-2 text-muted-foreground">
            Explore and manage your university research labs.
          </p>
        </div>

        <Button onClick={() => setIsOpen(true)}>
          <Plus className="size-4" aria-hidden="true" />
          New Lab
        </Button>
      </div>

      <div className="relative max-w-lg">
        <Search
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />

        <Input
          aria-label="Search labs"
          placeholder="Search labs, departments, or locations..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {deletingLabNo !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          Deleting lab...
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading labs...
        </p>
      ) : filteredLabs.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredLabs.map((lab) => (
            <LabCard
              key={lab.Lab_No}
              lab={lab}
              onEdit={setEditingLab}
              onDelete={(selectedLab) => {
                void handleDeleteLab(selectedLab);
              }}
            />
          ))}
        </div>
      ) : !error ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No labs found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or create a new lab.
          </p>
        </div>
      ) : null}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a lab</DialogTitle>

            <DialogDescription>
              Enter the lab details and a unique lab number.
            </DialogDescription>
          </DialogHeader>

          {isOpen && <LabForm onSubmit={handleCreateLab} />}
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingLab !== null}
        onOpenChange={(open) => {
          if (!open) setEditingLab(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit lab</DialogTitle>

            <DialogDescription>
              Update the lab details. The lab number cannot be changed.
            </DialogDescription>
          </DialogHeader>

          {editingLab && (
            <LabForm
              key={editingLab.Lab_No}
              initialLab={editingLab}
              onSubmit={handleUpdateLab}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
