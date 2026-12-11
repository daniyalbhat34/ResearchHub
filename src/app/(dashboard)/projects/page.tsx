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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [projectsResponse, labsResponse] = await Promise.all([
          fetch("/api/projects"),
          fetch("/api/labs"),
        ]);

        if (!projectsResponse.ok) {
          throw new Error("Could not load projects.");
        }

        if (!labsResponse.ok) {
          throw new Error("Could not load labs.");
        }

        const projectData: Project[] =
          await projectsResponse.json();

        const labData: ProjectLabOption[] =
          await labsResponse.json();

        setProjects(projectData);
        setLabs(labData);
      } catch (error) {
        setError(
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
      labFilter === "All" ||
      project.Lab_No === Number(labFilter);

    return matchesSearch && matchesLab;
  });

  async function handleCreateProject(
    project: NewProject,
  ): Promise<void> {
    const alreadyExists = projects.some(
      (item) => item.Project_Id === project.Project_Id,
    );

    if (alreadyExists) {
      throw new Error("A project with this number already exists.");
    }

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(project),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not create project.");
    }

    const savedProject: Project = data;

    setProjects((current) => [savedProject, ...current]);
    setIsFormOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Projects
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage research projects across your labs.
          </p>
        </div>

        <Button
          onClick={() => setIsFormOpen(true)}
          disabled={isLoading || Boolean(error) || labs.length === 0}
        >
          <Plus className="size-4" aria-hidden="true" />
          New Project
        </Button>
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

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading projects...
        </p>
      ) : error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.Project_Id}
              project={project}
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

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a project</DialogTitle>

            <DialogDescription>
              Enter the project details and select its lab.
            </DialogDescription>
          </DialogHeader>

          {isFormOpen && (
            <ProjectForm
              labs={labs}
              onSubmit={handleCreateProject}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
