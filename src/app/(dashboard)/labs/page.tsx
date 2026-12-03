"use client";

import { useState } from "react";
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

const initialLabs: Lab[] = [
  {
    id: 1,
    name: "AI Systems Lab",
    department: "Computer Science",
    lead: "Dr. Ayesha Khan",
    description:
      "Research in computer vision, machine learning, and language processing.",
  },
  {
    id: 2,
    name: "Sustainable Energy Lab",
    department: "Electrical Engineering",
    lead: "Dr. Sara Nadeem",
    description: "Research in energy forecasting and sustainable computing.",
  },
];

export default function LabsPage() {
  const [labs, setLabs] = useState(initialLabs);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filteredLabs = labs.filter((lab) =>
    `${lab.name} ${lab.department} ${lab.lead}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  function handleCreateLab(lab: NewLab) {
    setLabs((current) => [
      {
        ...lab,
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
          placeholder="Search labs, departments, or leads..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
        />
      </div>

      {filteredLabs.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredLabs.map((lab) => (
            <LabCard key={lab.id} lab={lab} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No labs found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or create a new lab.
          </p>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a lab</DialogTitle>

            <DialogDescription>
              Enter the details of your research lab.
            </DialogDescription>
          </DialogHeader>

          {isOpen && <LabForm onSubmit={handleCreateLab} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
