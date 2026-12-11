"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";

import EquipmentCard, {
  equipmentStatuses,
  type Equipment,
} from "../../../components/equipment/equipment-card";
import EquipmentForm, {
  type NewEquipment,
  type EquipmentLabOption,
} from "../../../components/equipment/equipment-form";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [labs, setLabs] = useState<EquipmentLabOption[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isOpen, setIsOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<Equipment | null>(null);

  const [canManage, setCanManage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [equipmentResponse, labsResponse, userResponse] =
          await Promise.all([
            fetch("/api/equipment"),
            fetch("/api/labs"),
            fetch("/api/me"),
          ]);

        if (
          !equipmentResponse.ok ||
          !labsResponse.ok ||
          !userResponse.ok
        ) {
          throw new Error("Could not load equipment data.");
        }

        const equipmentData: Equipment[] =
          await equipmentResponse.json();

        const labData: EquipmentLabOption[] =
          await labsResponse.json();

        const userData = await userResponse.json();

        setEquipment(equipmentData);
        setLabs(labData);
        setCanManage(userData.platformRole === "admin");
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load equipment data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredEquipment = equipment.filter((item) => {
    const matchesSearch =
      `${item.Name} ${item.Type} ${item.Lab_Name}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" || item.Status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  async function handleSaveEquipment(
    item: NewEquipment,
  ): Promise<void> {
    const isEditing = editingEquipment !== null;

    if (
      !isEditing &&
      equipment.some(
        (existing) => existing.Equipment_Id === item.Equipment_Id,
      )
    ) {
      throw new Error(
        "Equipment with this number already exists.",
      );
    }

    const url = isEditing
      ? `/api/equipment/${editingEquipment.Equipment_Id}`
      : "/api/equipment";

    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(item),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not save equipment.");
    }

    const savedEquipment: Equipment = data;

    setEquipment((current) =>
      isEditing
        ? current.map((existing) =>
            existing.Equipment_Id === savedEquipment.Equipment_Id
              ? savedEquipment
              : existing,
          )
        : [savedEquipment, ...current],
    );

    setIsOpen(false);
    setEditingEquipment(null);
  }

  async function handleDeleteEquipment(
    item: Equipment,
  ): Promise<void> {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `Delete "${item.Name}"? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setDeletingId(item.Equipment_Id);

    try {
      const response = await fetch(
        `/api/equipment/${item.Equipment_Id}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.error ?? "Could not delete equipment.",
        );
      }

      setEquipment((current) =>
        current.filter(
          (existing) => existing.Equipment_Id !== item.Equipment_Id,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not delete equipment.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Equipment
          </h1>

          <p className="mt-2 text-muted-foreground">
            Browse shared equipment and its operational status.
          </p>
        </div>

        {canManage && (
          <Button
            disabled={labs.length === 0}
            onClick={() => {
              setEditingEquipment(null);
              setIsOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Equipment
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search equipment"
            placeholder="Search equipment, types, or labs..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter equipment by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All statuses</option>

          {equipmentStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {deletingId !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          Deleting equipment...
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading equipment...
        </p>
      ) : filteredEquipment.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredEquipment.map((item) => (
            <EquipmentCard
              key={item.Equipment_Id}
              equipment={item}
              disabled={deletingId !== null}
              onEdit={
                canManage
                  ? (selected) => {
                      setEditingEquipment(selected);
                      setIsOpen(true);
                    }
                  : undefined
              }
              onDelete={
                canManage
                  ? (selected) => {
                      void handleDeleteEquipment(selected);
                    }
                  : undefined
              }
            />
          ))}
        </div>
      ) : !error ? (
        <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          No equipment found.
        </p>
      ) : null}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);

          if (!open) {
            setEditingEquipment(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingEquipment ? "Edit equipment" : "Add equipment"}
            </DialogTitle>

            <DialogDescription>
              Set the equipment details, lab, and operational status.
            </DialogDescription>
          </DialogHeader>

          {isOpen && (
            <EquipmentForm
              key={editingEquipment?.Equipment_Id ?? "new"}
              labs={labs}
              initialEquipment={editingEquipment ?? undefined}
              onSubmit={handleSaveEquipment}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}