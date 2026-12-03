"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "../../../components/ui/input";
import { Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import ProjectForm, {
  type NewProject,
} from "../../../components/projects/project-form";
import ProjectCard, {
  type Project,
} from "../../../components/projects/project-card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

const initialProjects: Project[] = [
  {
    id: 1,
    title: "Traffic AI",
    description:
      "Vehicle detection, tracking, and traffic analytics using computer vision.",
    status: "Active",
    members: 4,
    progress: 72,
  },
  {
    id: 2,
    title: "Campus Energy Forecasting",
    description:
      "Predict campus energy demand using historical data and machine learning.",
    status: "Active",
    members: 5,
    progress: 58,
  },
  {
    id: 3,
    title: "Research Discovery",
    description:
      "Help researchers discover relevant publications across university labs.",
    status: "Planning",
    members: 3,
    progress: 24,
  },
  {
    id: 4,
    title: "Water Quality Analysis",
    description:
      "Analyze water samples and document changes in environmental conditions.",
    status: "Completed",
    members: 6,
    progress: 100,
  },
];

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesStatus = status === "All" || project.status === status;

    return matchesSearch && matchesStatus;
  });

  function handleCreateProject(newProject: NewProject) {
    setProjects((currentProjects) => [
      {
        ...newProject,
        id: Math.max(0, ...currentProjects.map((project) => project.id)) + 1,
        members: 0,
        progress: newProject.status === "Completed" ? 100 : 0,
      },
      ...currentProjects,
    ]);

    setIsFormOpen(false);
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

        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="size-4" aria-hidden="true" />
          New Project
        </Button>
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a project</DialogTitle>

            <DialogDescription>
              Enter the details of your new research project.
            </DialogDescription>
          </DialogHeader>

          {isFormOpen && <ProjectForm onSubmit={handleCreateProject} />}
        </DialogContent>
      </Dialog>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            aria-label="Search projects"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter projects by status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="All">All statuses</option>
          <option value="Planning">Planning</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">No projects found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or status filter.
          </p>
        </div>
      )}
    </div>
  );
}
