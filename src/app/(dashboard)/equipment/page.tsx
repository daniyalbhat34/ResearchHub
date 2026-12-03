"use client";

import { useState } from "react";
import { Box, Microscope, Monitor, Search } from "lucide-react";
import EquipmentCard, {
  type Equipment,
} from "../../../components/equipment/equipment-card";
import ReservationForm, {
  type ReservationDetails,
} from "../../../components/equipment/reservation-form";
import ReservationTable, {
  type Reservation,
} from "../../../components/equipment/reservation-table";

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

// Temporary records for checking the UI.
const equipment: Equipment[] = [
  {
    id: 1,
    name: "GPU Workstation",
    description: "Computing equipment for model training and analysis.",
    lab: "AI Systems Lab",
    location: "Computing Room A",
    icon: Monitor,
  },
  {
    id: 2,
    name: "Electron Microscope",
    description: "High-resolution imaging for materials research.",
    lab: "Materials Lab",
    location: "Imaging Room B",
    icon: Microscope,
  },
  {
    id: 3,
    name: "3D Printer",
    description: "Rapid prototyping for research and experiments.",
    lab: "Materials Lab",
    location: "Prototyping Room",
    icon: Box,
  },
];

export default function EquipmentPage() {
  const [search, setSearch] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(
    null,
  );
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [message, setMessage] = useState("");

  const filteredEquipment = equipment.filter((item) =>
    `${item.name} ${item.lab} ${item.location}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  function handleReserve(details: ReservationDetails): string | undefined {
    if (!selectedEquipment) {
      return "Select equipment first.";
    }

    const item = selectedEquipment;

    const overlaps = reservations.some(
      (reservation) =>
        reservation.equipmentId === item.id &&
        reservation.date === details.date &&
        details.startTime < reservation.endTime &&
        details.endTime > reservation.startTime,
    );

    if (overlaps) {
      return "This equipment already has a booking during that time.";
    }

    setReservations((current) => [
      ...current,
      {
        ...details,
        id: Math.max(0, ...current.map((record) => record.id)) + 1,
        equipmentId: item.id,
        equipmentName: item.name,
      },
    ]);

    setSelectedEquipment(null);
    setMessage("Demo reservation added.");

    return undefined;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Equipment Booking</h1>

        <p className="mt-2 text-muted-foreground">
          Browse shared equipment and reserve a time.
        </p>
      </div>

      {message && (
        <p
          role="status"
          className="rounded-md bg-green-100 p-3 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      <div className="relative max-w-lg">
        <Search
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />

        <Input
          aria-label="Search equipment"
          placeholder="Search equipment, labs, or locations..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
        />
      </div>

      {filteredEquipment.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredEquipment.map((item) => (
            <EquipmentCard
              key={item.id}
              equipment={item}
              onReserve={(selected) => {
                setMessage("");
                setSelectedEquipment(selected);
              }}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          No equipment found.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Your Reservations</CardTitle>
        </CardHeader>

        <CardContent>
          <ReservationTable reservations={reservations} />
        </CardContent>
      </Card>

      <Dialog
        open={selectedEquipment !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedEquipment(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reserve equipment</DialogTitle>

            <DialogDescription>
              Choose a date and time for {selectedEquipment?.name}.
            </DialogDescription>
          </DialogHeader>

          {selectedEquipment && (
            <ReservationForm
              key={selectedEquipment.id}
              onSubmit={handleReserve}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
