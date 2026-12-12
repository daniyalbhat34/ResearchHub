"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";

import ProjectForm, {
  type NewProject,
  type ProjectLabOption,
} from "../../../components/projects/project-form";
import ProjectCard, {
  type Project,
} from "../../../components/projects/project-card";

import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [labs, setLabs] = useState<ProjectLabOption[]>([]);

  const [search, setSearch] = useState("");
  const [labFilter, setLabFilter] = useState("All");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [canManage, setCanManage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [projectsResponse, labsResponse, userResponse] =
          await Promise.all([
            fetch("/api/projects"),
            fetch("/api/labs"),
            fetch("/api/me"),
          ]);

        if (!projectsResponse.ok) {
          throw new Error("Could not load projects.");
        }

        if (!labsResponse.ok) {
          throw new Error("Could not load labs.");
        }

        if (!userResponse.ok) {
          throw new Error("Could not load account permissions.");
        }

        const projectData: Project[] = await projectsResponse.json();

        const labData: ProjectLabOption[] = await labsResponse.json();

        const userData = await userResponse.json();

        setProjects(projectData);
        setLabs(labData);
        setCanManage(userData.platformRole === "admin");
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "Could not load project data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      `${project.Title} ${project.Description} ${project.Lab_Name}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesLab =
      labFilter === "All" || project.Lab_No === Number(labFilter);

    return matchesSearch && matchesLab;
  });

  async function handleSaveProject(project: NewProject): Promise<void> {
    const isEditing = editingProject !== null;

    if (
      !isEditing &&
      projects.some((item) => item.Project_Id === project.Project_Id)
    ) {
      throw new Error("A project with this number already exists.");
    }

    const response = await fetch("/api/projects", {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(project),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not save project.");
    }

    const savedProject: Project = data;

    setProjects((current) =>
      isEditing
        ? current.map((item) =>
            item.Project_Id === savedProject.Project_Id ? savedProject : item,
          )
        : [savedProject, ...current],
    );

    setIsFormOpen(false);
    setEditingProject(null);
  }

  async function handleDeleteProject(project: Project): Promise<void> {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `Delete "${project.Title}" and its researcher assignments? ` +
        "Researcher accounts will remain. Projects with experiments " +
        "or publications cannot be deleted.",
    );

    if (!confirmed) return;

    setActionError("");
    setDeletingId(project.Project_Id);

    try {
      const response = await fetch("/api/projects", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Project_Id: project.Project_Id,
        }),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(data.error ?? "Could not delete project.");
      }

      setProjects((current) =>
        current.filter((item) => item.Project_Id !== project.Project_Id),
      );
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete project.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>

          <p className="mt-2 text-muted-foreground">
            Manage research projects across your labs.
          </p>
        </div>

        {canManage && (
          <Button
            onClick={() => {
              setEditingProject(null);
              setIsFormOpen(true);
            }}
            disabled={
              isLoading ||
              Boolean(loadError) ||
              labs.length === 0 ||
              deletingId !== null
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            New Project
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
            aria-label="Search projects"
            placeholder="Search projects or labs..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter projects by lab"
          value={labFilter}
          onChange={(event) => setLabFilter(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All labs</option>

          {labs.map((lab) => (
            <option key={lab.Lab_No} value={lab.Lab_No}>
              {lab.Name}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}

      {deletingId !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          Deleting project...
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading projects...
        </p>
      ) : loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.Project_Id}
              project={project}
              disabled={deletingId !== null}
              onEdit={
                canManage
                  ? (selectedProject) => {
                      setEditingProject(selectedProject);
                      setIsFormOpen(true);
                    }
                  : undefined
              }
              onDelete={
                canManage
                  ? (selectedProject) => {
                      void handleDeleteProject(selectedProject);
                    }
                  : undefined
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No projects found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or lab filter.
          </p>
        </div>
      )}

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            setEditingProject(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingProject ? "Edit project" : "Create a project"}
            </DialogTitle>

            <DialogDescription>
              Enter the project details and select its lab.
            </DialogDescription>
          </DialogHeader>

          {isFormOpen && (
            <ProjectForm
              key={editingProject?.Project_Id ?? "new"}
              labs={labs}
              initialProject={editingProject ?? undefined}
              onSubmit={handleSaveProject}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
