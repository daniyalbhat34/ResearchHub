import {
  Box,
  Microscope,
  Monitor,
  Pencil,
  Trash2,
} from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";

export const equipmentStatuses = [
  "Available",
  "Maintenance",
  "Out of service",
] as const;

export type Equipment = {
  Equipment_Id: number;
  Name: string;
  Status: string;
  Type: string;
  Lab_No: number;
  Lab_Name: string;
};

type EquipmentCardProps = {
  equipment: Equipment;
  onEdit?: (equipment: Equipment) => void;
  onDelete?: (equipment: Equipment) => void;
  onReserve?: (equipment: Equipment) => void;
  disabled?: boolean;
};

const statusStyles: Record<string, string> = {
  Available: "bg-green-100 text-green-700",
  Maintenance: "bg-amber-100 text-amber-800",
  "Out of service": "bg-red-100 text-red-700",
};

export default function EquipmentCard({
  equipment,
  onEdit,
  onDelete,
  onReserve,
  disabled = false,
}: EquipmentCardProps) {
  const type = equipment.Type.toLowerCase();

  const Icon =
    type.includes("comput") || type.includes("gpu")
      ? Monitor
      : type.includes("microscop") || type.includes("imag")
        ? Microscope
        : Box;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <Icon className="size-6" aria-hidden="true" />
          </div>

          <Badge
            variant="secondary"
            className={statusStyles[equipment.Status]}
          >
            {equipment.Status}
          </Badge>
        </div>

        <CardTitle className="mt-4 text-lg">
          {equipment.Name}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="space-y-1 text-sm">
          <p className="font-medium">{equipment.Lab_Name}</p>

          <p className="text-muted-foreground">
            Type: {equipment.Type}
          </p>

          <p className="text-muted-foreground">
            Equipment #{equipment.Equipment_Id}
          </p>
        </div>

        <div className="mt-auto space-y-3">
          {onReserve && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={disabled || equipment.Status !== "Available"}
              onClick={() => onReserve(equipment)}
            >
              Reserve a time
            </Button>
          )}

          {(onEdit || onDelete) && (
            <div className="flex gap-2">
              {onEdit && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={disabled}
                  onClick={() => onEdit(equipment)}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit
                </Button>
              )}

              {onDelete && (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={disabled}
                  onClick={() => onDelete(equipment)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
