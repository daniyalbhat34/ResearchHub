"use client";

import { useState } from "react";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export type ReservationDetails = {
  date: string;
  startTime: string;
  endTime: string;
};

type ReservationFormProps = {
  onSubmit: (details: ReservationDetails) => string | undefined;
};

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ReservationForm({ onSubmit }: ReservationFormProps) {
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const date = String(form.get("date") ?? "");
        const startTime = String(form.get("startTime") ?? "");
        const endTime = String(form.get("endTime") ?? "");

        if (!date || !startTime || !endTime) {
          setError("Complete all fields.");
          return;
        }

        if (startTime >= endTime) {
          setError("End time must be after start time.");
          return;
        }

        const startsAt = new Date(`${date}T${startTime}`);

        if (
          Number.isNaN(startsAt.getTime()) ||
          startsAt.getTime() <= Date.now()
        ) {
          setError("Choose a start time in the future.");
          return;
        }

        const submissionError = onSubmit({
          date,
          startTime,
          endTime,
        });

        setError(submissionError ?? "");
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="reservation-date">Date</Label>

        <Input
          id="reservation-date"
          name="date"
          type="date"
          min={getLocalDate()}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="reservation-start">Start time</Label>

          <Input id="reservation-start" name="startTime" type="time" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reservation-end">End time</Label>

          <Input id="reservation-end" name="endTime" type="time" required />
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Times use your computer’s local timezone.
      </p>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full">
        Create reservation
      </Button>
    </form>
  );
}
