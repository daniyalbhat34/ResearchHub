"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type LabOption = {
  Lab_No: number;
  Name: string;
};

export default function InviteDialog({ labs }: { labs: LabOption[] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  return (
    <Dialog
      onOpenChange={() => {
        setError("");
        setMessage("");
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Invite people"
        >
          <UserPlus className="size-5" aria-hidden="true" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a researcher</DialogTitle>

          <DialogDescription>
            Invite someone using their UCR email. Invitations expire after seven
            days.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();

            if (isSubmitting || message) {
              return;
            }

            const form = new FormData(event.currentTarget);

            setIsSubmitting(true);
            setError("");
            setMessage("");

            try {
              const response = await fetch("/api/invitations", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  email: String(form.get("email") ?? "").trim(),
                  labNo: Number(form.get("labNo")),
                  labRole: String(form.get("labRole") ?? ""),
                }),
              });

              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.error ?? "Could not create invitation.");
              }

              setMessage(data.message);
            } catch (error) {
              setError(
                error instanceof Error
                  ? error.message
                  : "Could not create invitation.",
              );
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <fieldset
            disabled={isSubmitting || Boolean(message)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="invite-email">UCR email</Label>

              <Input
                id="invite-email"
                name="email"
                type="email"
                placeholder="name@ucr.edu"
                maxLength={255}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-lab">Lab</Label>

              <select
                id="invite-lab"
                name="labNo"
                defaultValue=""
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

              {labs.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Create a lab before inviting someone.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-role">Lab role</Label>

              <select
                id="invite-role"
                name="labRole"
                defaultValue="student"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="student">Student</option>
                <option value="professor">Professor</option>
              </select>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={labs.length === 0}
            >
              {isSubmitting ? "Creating invitation..." : "Create invitation"}
            </Button>
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-sm text-muted-foreground">
              {message}
            </p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
