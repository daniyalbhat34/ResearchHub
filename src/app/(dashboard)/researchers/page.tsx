"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import ResearcherCard, {
  type Researcher,
} from "../../../components/researchers/researcher-card";
import { Input } from "../../../components/ui/input";

export default function ResearchersPage() {
  const [researchers, setResearchers] = useState<Researcher[]>([]);
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResearchers() {
      try {
        const response = await fetch("/api/researchers");

        if (!response.ok) {
          throw new Error("Could not load researchers.");
        }

        const data: Researcher[] = await response.json();
        setResearchers(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load researchers.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadResearchers();
  }, []);

  const positions = Array.from(
    new Set(researchers.map((researcher) => researcher.Position)),
  ).sort();

  const filteredResearchers = researchers.filter((researcher) => {
    const searchableText = [
      researcher.Name,
      researcher.Email,
      researcher.Position,
      ...researcher.Labs.flatMap((lab) => [
        lab.Name,
        lab.Department,
      ]),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(
      search.trim().toLowerCase(),
    );

    const matchesPosition =
      positionFilter === "All" ||
      researcher.Position === positionFilter;

    return matchesSearch && matchesPosition;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Researchers
        </h1>

        <p className="mt-2 text-muted-foreground">
          Discover researchers and their research labs.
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
            placeholder="Search names, emails, labs, or departments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter researchers by position"
          value={positionFilter}
          onChange={(event) =>
            setPositionFilter(event.target.value)
          }
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All positions</option>

          {positions.map((position) => (
            <option key={position} value={position}>
              {position}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading researchers...
        </p>
      ) : error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        <>
          <p
            role="status"
            className="text-sm text-muted-foreground"
          >
            {filteredResearchers.length} researchers found
          </p>

          {filteredResearchers.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredResearchers.map((researcher) => (
                <ResearcherCard
                  key={researcher.Id}
                  researcher={researcher}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <h2 className="font-semibold">
                No researchers found
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Try another search or position filter.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
