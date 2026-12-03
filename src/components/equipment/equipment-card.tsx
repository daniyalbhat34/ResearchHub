import type { LucideIcon } from "lucide-react";

import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

export type Equipment = {
  id: number;
  name: string;
  description: string;
  lab: string;
  location: string;
  icon: LucideIcon;
};

type EquipmentCardProps = {
  equipment: Equipment;
  onReserve: (equipment: Equipment) => void;
};

export default function EquipmentCard({
  equipment,
  onReserve,
}: EquipmentCardProps) {
  const Icon = equipment.icon;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="mb-4">
          <div className="inline-flex rounded-xl bg-violet-100 p-3 text-violet-600">
            <Icon className="size-6" aria-hidden="true" />
          </div>
        </div>

        <CardTitle className="text-lg">{equipment.name}</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm text-muted-foreground">{equipment.description}</p>

        <div className="space-y-1 text-sm">
          <p className="font-medium">{equipment.lab}</p>

          <p className="text-muted-foreground">{equipment.location}</p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="mt-auto w-full"
          onClick={() => onReserve(equipment)}
        >
          Reserve a time
        </Button>
      </CardContent>
    </Card>
  );
}
