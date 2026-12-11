"use client";

import { useState } from "react";
import {
  equipmentStatuses,
  type Equipment,
} from "./equipment-card";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export type NewEquipment = Pick<
  Equipment,
  "Equipment_Id" | "Name" | "Status" | "Type" | "Lab_No"
>;

export type EquipmentLabOption = {
  Lab_No: number;
  Name: string;
};

type EquipmentFormProps = {
  labs: EquipmentLabOption[];
  initialEquipment?: Equipment;
  onSubmit: (equipment: NewEquipment) => Promise<void>;
};

export default function EquipmentForm({
  labs,
  initialEquipment,
  onSubmit,
}: EquipmentFormProps) {
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(initialEquipment);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();

        if (isSaving) return;

        const form = new FormData(event.currentTarget);

        const Equipment_Id = Number(form.get("Equipment_Id"));
        const Name = String(form.get("Name") ?? "").trim();
        const Status = String(form.get("Status") ?? "");
        const Type = String(form.get("Type") ?? "").trim();
        const Lab_No = Number(form.get("Lab_No"));

        if (
          !Number.isInteger(Equipment_Id) ||
          Equipment_Id < 1 ||
          Equipment_Id > 2147483647
        ) {
          setError("Enter a valid positive equipment number.");
          return;
        }

        if (!Name || Name.length > 255) {
          setError("Enter a name of at most 255 characters.");
          return;
        }

        if (!Type || Type.length > 50) {
          setError("Enter a type of at most 50 characters.");
          return;
        }

        if (!equipmentStatuses.some((status) => status === Status)) {
          setError("Select a valid status.");
          return;
        }

        if (!labs.some((lab) => lab.Lab_No === Lab_No)) {
          setError("Select a valid lab.");
          return;
        }

        setError("");
        setIsSaving(true);

        try {
          await onSubmit({
            Equipment_Id,
            Name,
            Status,
            Type,
            Lab_No,
          });
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not save equipment.",
          );
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <fieldset disabled={isSaving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="equipment-number">Equipment number</Label>

          <Input
            id="equipment-number"
            name="Equipment_Id"
            type="number"
            min={1}
            max={2147483647}
            step={1}
            defaultValue={initialEquipment?.Equipment_Id}
            readOnly={isEditing}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="equipment-name">Name</Label>

          <Input
            id="equipment-name"
            name="Name"
            defaultValue={initialEquipment?.Name}
            maxLength={255}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="equipment-type">Type</Label>

          <Input
            id="equipment-type"
            name="Type"
            placeholder="For example, Computing or Imaging"
            defaultValue={initialEquipment?.Type}
            maxLength={50}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="equipment-status">Status</Label>

          <select
            id="equipment-status"
            name="Status"
            defaultValue={initialEquipment?.Status ?? "Available"}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            required
          >
            {initialEquipment &&
              !equipmentStatuses.some(
                (status) => status === initialEquipment.Status,
              ) && (
                <option value={initialEquipment.Status} disabled>
                  Select a supported status
                </option>
              )}

            {equipmentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="equipment-lab">Lab</Label>

          <select
            id="equipment-lab"
            name="Lab_No"
            defaultValue={initialEquipment?.Lab_No ?? ""}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            required
          >
            <option value="" disabled>
              Select a lab
            </option>

            {labs.map((lab) => (
              <option key={lab.Lab_No} value={lab.Lab_No}>
                {lab.Name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={labs.length === 0}
        >
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update equipment"
              : "Create equipment"}
        </Button>
      </fieldset>
    </form>
  );
}
