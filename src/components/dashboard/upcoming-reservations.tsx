import Link from "next/link";
import { CalendarDays, Monitor, Microscope, Box } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

const reservations = [
  {
    id: 1,
    equipment: "GPU Workstation",
    location: "Lab Computing Room A",
    day: "Today",
    time: "2:00 PM",
    icon: Monitor,
  },
  {
    id: 2,
    equipment: "Electron Microscope",
    location: "Nano Imaging Lab",
    day: "Tomorrow",
    time: "10:00 AM",
    icon: Microscope,
  },
  {
    id: 3,
    equipment: "3D Printer",
    location: "Prototyping Lab",
    day: "Friday",
    time: "1:00 PM",
    icon: Box,
  },
];

export default function UpcomingReservations() {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>Upcoming Reservations</CardTitle>

        <Link
          href="/equipment"
          className="text-sm font-medium text-violet-600 hover:underline"
        >
          View all
        </Link>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {reservations.map((reservation) => (
            <li
              key={reservation.id}
              className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <reservation.icon className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold">{reservation.equipment}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {reservation.location}
                </p>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <CalendarDays
                  className="mt-0.5 size-4 text-muted-foreground"
                  aria-hidden="true"
                />

                <div>
                  <p>{reservation.day}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {reservation.time}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
