"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import PublicationCard, {
  type Publication,
} from "../../../components/publications/publication-card";
import PublicationForm, {
  type NewPublication,
  type PublicationProjectOption,
} from "../../../components/publications/publication-form";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [projects, setProjects] = useState<PublicationProjectOption[]>([]);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);
  const [editingPublication, setEditingPublication] = useState<Publication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [publicationsResponse, projectsResponse, userResponse] =
          await Promise.all([
            fetch("/api/publications"),
            fetch("/api/projects"),
            fetch("/api/me"),
          ]);

        if (
          !publicationsResponse.ok ||
          !projectsResponse.ok ||
          !userResponse.ok
        ) {
          throw new Error("Could not load publication data.");
        }

        const publicationData: Publication[] =
          await publicationsResponse.json();

        const projectData: PublicationProjectOption[] =
          await projectsResponse.json();

        const userData = await userResponse.json();

        setPublications(publicationData);
        setProjects(projectData);
        setCanManage(userData.platformRole === "admin");
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load publication data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredPublications = publications.filter((publication) => {
    const matchesSearch =
      `${publication.Title} ${publication.Project_Title} ${
        publication.Lab_Name
      } ${publication.Year}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesProject =
      projectFilter === "All" ||
      publication.Project_Id === Number(projectFilter);

    return matchesSearch && matchesProject;
  });

  async function handleSavePublication(
    publication: NewPublication,
  ): Promise<void> {
    const isEditing = editingPublication !== null;

    if (!isEditing) {
      const alreadyExists = publications.some(
        (item) =>
          item.Publication_No === publication.Publication_No,
      );

      if (alreadyExists) {
        throw new Error(
          "A publication with this number already exists.",
        );
      }
    }

    const url = "/api/publications";

    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(publication),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not save publication.");
    }

    const savedPublication: Publication = data;

    setPublications((current) =>
      isEditing
        ? current.map((item) =>
            item.Publication_No === savedPublication.Publication_No
              ? savedPublication
              : item,
          )
        : [savedPublication, ...current],
    );

    setIsOpen(false);
    setEditingPublication(null);
  }

  async function handleDeletePublication(
    publication: Publication,
  ): Promise<void> {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `Delete "${publication.Title}" and its author links? ` +
        "Researcher records will remain. This cannot be undone.",
    );

    if (!confirmed) return;

    setError("");
    setDeletingId(publication.Publication_No);

    try {
      const response = await fetch("/api/publications", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
        Publication_No: publication.Publication_No,
      }),
    });
      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.error ?? "Could not delete publication.",
        );
      }

      setPublications((current) =>
        current.filter(
          (item) =>
            item.Publication_No !== publication.Publication_No,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not delete publication.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Publications
          </h1>

          <p className="mt-2 text-muted-foreground">
            Organize research publications across your labs.
          </p>
        </div>

        {canManage && (
          <Button
            disabled={projects.length === 0}
            onClick={() => {
              setEditingPublication(null);
              setIsOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Publication
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search publications"
            placeholder="Search titles, projects, labs, or years..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter publications by project"
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All projects</option>

          {projects.map((project) => (
            <option
              key={project.Project_Id}
              value={project.Project_Id}
            >
              {project.Title}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {deletingId !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          Deleting publication...
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading publications...
        </p>
      ) : filteredPublications.length > 0 ? (
        <div className="space-y-4">
          {filteredPublications.map((publication) => (
            <PublicationCard
              key={publication.Publication_No}
              publication={publication}
              disabled={deletingId !== null}
              onEdit={
                canManage
                  ? (selectedPublication) => {
                      setEditingPublication(selectedPublication);
                      setIsOpen(true);
                    }
                  : undefined
              }
              onDelete={
                canManage
                  ? (selectedPublication) => {
                      void handleDeletePublication(
                        selectedPublication,
                      );
                    }
                  : undefined
              }
            />
          ))}
        </div>
      ) : !error ? (
        <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          No publications found.
        </p>
      ) : null}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);

          if (!open) {
            setEditingPublication(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingPublication
                ? "Edit publication"
                : "Add a publication"}
            </DialogTitle>

            <DialogDescription>
              Enter the publication details and select its project.
            </DialogDescription>
          </DialogHeader>

          {isOpen && (
            <PublicationForm
              key={editingPublication?.Publication_No ?? "new"}
              projects={projects}
              initialPublication={editingPublication ?? undefined}
              onSubmit={handleSavePublication}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
