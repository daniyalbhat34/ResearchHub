export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Project Details</h1>

      <p className="text-muted-foreground">Project ID: {projectId}</p>
    </div>
  );
}
