"use client";

import { useState, useEffect } from "react";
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

  useEffect(()=>{
    async function loadLabs() {
        try{
            const response = await fetch("/api/labs")
            if(!response.ok){
                throw new Error("Could not load labs.")
            }

            const data = await response.json()
            setLabs(data);
            
        } catch(error){
            console.error(error);
        }
    }
    loadLabs();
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

  if (!response.ok) {
    throw new Error("Could not create lab.");
  }

  const savedLab = await response.json();

    setLabs((current) => [savedLab, ...current]);
    setIsOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Research Labs
          </h1>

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

      {filteredLabs.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredLabs.map((lab) => (
            <LabCard key={lab.Lab_No} lab={lab} />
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
              Enter the lab details and a unique lab number.
            </DialogDescription>
          </DialogHeader>

          {isOpen && <LabForm onSubmit={handleCreateLab} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
