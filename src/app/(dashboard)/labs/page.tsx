"use client";

import { useState } from "react";
import { Microscope, Plus, Search } from "lucide-react";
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

type Lab = {
  id: number;
  name: string;
  department: string;
  lead: string;
  description: string;
};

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
  const [error, setError] = useState("");

  const filteredLabs = labs.filter((lab) =>
    `${lab.name} ${lab.department} ${lab.lead}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Labs</h1>

          <p className="mt-2 text-muted-foreground">
            Explore and manage your university research labs.
          </p>
        </div>

        <Button
          onClick={() => {
            setError("");
            setIsOpen(true);
          }}
        >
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
            <Card key={lab.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                    <Microscope className="size-5" aria-hidden="true" />
                  </div>

                  <Badge variant="secondary">{lab.department}</Badge>
                </div>

                <CardTitle className="mt-4 text-lg">{lab.name}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {lab.description}
                </p>

                <p className="text-sm">
                  <span className="font-medium">Lab lead:</span> {lab.lead}
                </p>
              </CardContent>
            </Card>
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

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();

              const form = new FormData(event.currentTarget);

              const name = String(form.get("name") ?? "").trim();
              const department = String(form.get("department") ?? "").trim();
              const lead = String(form.get("lead") ?? "").trim();
              const description = String(form.get("description") ?? "").trim();

              if (!name || !department || !lead || !description) {
                setError("Complete all fields.");
                return;
              }

              setLabs((current) => [
                {
                  id: Math.max(0, ...current.map((lab) => lab.id)) + 1,
                  name,
                  department,
                  lead,
                  description,
                },
                ...current,
              ]);

              setIsOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="lab-name">Lab name</Label>
              <Input id="lab-name" name="name" maxLength={150} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lab-department">Department</Label>
              <Input id="lab-department" name="department" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lab-lead">Lab lead</Label>
              <Input id="lab-lead" name="lead" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lab-description">Description</Label>
              <textarea
                id="lab-description"
                name="description"
                rows={3}
                maxLength={2000}
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full">
              Create lab
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
