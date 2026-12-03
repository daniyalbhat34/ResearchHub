"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ResearcherCard, {
  type Researcher,
} from "../../../components/researchers/researcher-card";
import { Input } from "../../../components/ui/input";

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

    const matchesSearch = searchableText.includes(
      search.trim().toLowerCase(),
    );

    const matchesRole =
      roleFilter === "All" || researcher.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Researchers
        </h1>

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
            <ResearcherCard
              key={researcher.id}
              researcher={researcher}
            />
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
