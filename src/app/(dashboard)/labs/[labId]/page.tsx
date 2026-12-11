"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin, Microscope } from "lucide-react";

import type { Lab } from "../../../../components/labs/lab-card";

import ProjectCard, {
  type Project,
} from "../../../../components/projects/project-card";

import EquipmentCard, {
  type Equipment,
} from "../../../../components/equipment/equipment-card";

import ResearcherCard, {
  type Researcher,
} from "../../../../components/researchers/researcher-card";

import { Badge } from "../../../../components/ui/badge";
import {
  Card,
  CardContent,
} from "../../../../components/ui/card";

export default function LabDetailsPage() {
  return (
    <Suspense fallback={<p>Loading lab...</p>}>
      <LabDetails />
    </Suspense>
  );
}

function LabDetails() {
  const { labId } = useParams<{ labId: string }>();

  const [lab, setLab] = useState<Lab | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [researchers, setResearchers] = useState<Researcher[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadLab() {
      setIsLoading(true);
      setError("");

      try {
        const number = Number(labId);

        if (
          !/^\d+$/.test(labId) ||
          !Number.isInteger(number) ||
          number < 1 ||
          number > 2147483647
        ) {
          throw new Error("Invalid lab number.");
        }

        const labResponse = await fetch(`/api/labs/${labId}`);

        if (labResponse.status === 404) {
          throw new Error("Lab not found or you do not have access.");
        }

        if (labResponse.status === 401 || labResponse.status === 403) {
          throw new Error("Please sign in with an authorized account.");
        }

        if (!labResponse.ok) {
          throw new Error("Could not load this lab.");
        }

        const labData: Lab = await labResponse.json();

        const [
          projectsResponse,
          equipmentResponse,
          researchersResponse,
        ] = await Promise.all([
          fetch("/api/projects"),
          fetch("/api/equipment"),
          fetch("/api/researchers"),
        ]);

        if (
          !projectsResponse.ok ||
          !equipmentResponse.ok ||
          !researchersResponse.ok
        ) {
          throw new Error("Could not load the lab's related records.");
        }

        const projectData: Project[] =
          await projectsResponse.json();

        const equipmentData: Equipment[] =
          await equipmentResponse.json();

        const researcherData: Researcher[] =
          await researchersResponse.json();

        if (ignore) return;

        setLab(labData);

        setProjects(
          projectData.filter(
            (project) => project.Lab_No === labData.Lab_No,
          ),
        );

        setEquipment(
          equipmentData.filter(
            (item) => item.Lab_No === labData.Lab_No,
          ),
        );

        setResearchers(
          researcherData.filter((researcher) =>
            researcher.Labs.some(
              (membership) =>
                membership.Lab_No === labData.Lab_No,
            ),
          ),
        );
      } catch (error) {
        if (ignore) return;

        setError(
          error instanceof Error
            ? error.message
            : "Could not load lab details.",
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    void loadLab();

    return () => {
      ignore = true;
    };
  }, [labId]);

  if (isLoading) {
    return <p role="status">Loading lab...</p>;
  }

  if (error || !lab) {
    return (
      <div className="space-y-4">
        <Link
          href="/labs"
          className="inline-flex items-center gap-2 text-sm text-violet-600 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to labs
        </Link>

        <p role="alert" className="text-destructive">
          {error || "Lab not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        href="/labs"
        className="inline-flex items-center gap-2 text-sm text-violet-600 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to labs
      </Link>

      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
          <Microscope className="size-8" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight">
            {lab.Name}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary">{lab.Department}</Badge>

            <span className="text-sm text-muted-foreground">
              Lab #{lab.Lab_No}
            </span>
          </div>

          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" />
            {lab.Location}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CountCard title="Projects" count={projects.length} />
        <CountCard title="Researchers" count={researchers.length} />
        <CountCard title="Equipment" count={equipment.length} />
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Projects</h2>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.Project_Id}
                project={project}
              />
            ))}
          </div>
        ) : (
          <EmptyMessage message="No projects assigned to this lab." />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Researchers</h2>

        {researchers.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {researchers.map((researcher) => (
              <ResearcherCard
                key={researcher.Id}
                researcher={researcher}
              />
            ))}
          </div>
        ) : (
          <EmptyMessage message="No researcher profiles assigned to this lab." />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Equipment</h2>

        {equipment.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {equipment.map((item) => (
              <EquipmentCard
                key={item.Equipment_Id}
                equipment={item}
              />
            ))}
          </div>
        ) : (
          <EmptyMessage message="No equipment assigned to this lab." />
        )}
      </section>
    </div>
  );
}

function CountCard({
  title,
  count,
}: {
  title: string;
  count: number;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-2 text-3xl font-bold">{count}</p>
      </CardContent>
    </Card>
  );
}

function EmptyMessage({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
      {message}
    </p>
  );
}