"use client";

import { useState } from "react";
import { GraduationCap, Microscope, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Badge } from "../../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";

type Researcher = {
  id: number;
  name: string;
  role: "Student" | "Professor" | "Admin";
  department: string;
  lab: string;
  interests: string[];
};

const researchers: Researcher[] = [
  {
    id: 1,
    name: "Daniyal Bhat",
    role: "Student",
    department: "Computer Science",
    lab: "AI Systems Lab",
    interests: ["Computer Vision", "Machine Learning"],
  },
  {
    id: 2,
    name: "Sara Khan",
    role: "Professor",
    department: "Electrical Engineering",
    lab: "Sustainable Energy Lab",
    interests: ["Energy", "Forecasting"],
  },
  {
    id: 3,
    name: "Ali Ahmed",
    role: "Student",
    department: "Computer Science",
    lab: "AI Systems Lab",
    interests: ["NLP", "Information Retrieval"],
  },
  {
    id: 4,
    name: "Fatima Rehman",
    role: "Student",
    department: "Bioengineering",
    lab: "Bioengineering Lab",
    interests: ["Medical Imaging", "Deep Learning"],
  },
];

const roleStyles = {
  Student: "bg-violet-100 text-violet-700",
  Professor: "bg-blue-100 text-blue-700",
  Admin: "bg-green-100 text-green-700",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function ResearchersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const filteredResearchers = researchers.filter((researcher) => {
    const searchableText = [
      researcher.name,
      researcher.department,
      researcher.lab,
      ...researcher.interests,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search.trim().toLowerCase());

    const matchesRole = roleFilter === "All" || researcher.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Researchers</h1>

        <p className="mt-2 text-muted-foreground">
          Discover researchers, their labs, and areas of expertise.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search researchers"
            placeholder="Search names, labs, or research interests..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter researchers by role"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All roles</option>
          <option value="Student">Students</option>
          <option value="Professor">Professors</option>
          <option value="Admin">Admins</option>
        </select>
      </div>

      <p className="text-sm text-muted-foreground" role="status">
        {filteredResearchers.length} researchers found
      </p>

      {filteredResearchers.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredResearchers.map((researcher) => (
            <Card key={researcher.id}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="size-12">
                    <AvatarFallback className="bg-violet-100 font-semibold text-violet-700">
                      {getInitials(researcher.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 space-y-2">
                    <CardTitle className="text-lg">{researcher.name}</CardTitle>

                    <Badge
                      variant="secondary"
                      className={roleStyles[researcher.role]}
                    >
                      {researcher.role}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-start gap-2 text-sm">
                  <GraduationCap
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />

                  <span>{researcher.department}</span>
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <Microscope
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />

                  <span>{researcher.lab}</span>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Research interests
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {researcher.interests.map((interest) => (
                      <Badge key={interest} variant="secondary">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No researchers found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try a different search or role filter.
          </p>
        </div>
      )}
    </div>
  );
}
