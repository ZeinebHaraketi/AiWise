import { Suspense } from "react";
import { ProjectDetails } from "@/components/projects/details/project-details";

type ProjectDetailsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

async function ProjectDetailsContent({
  params,
}: ProjectDetailsPageProps) {
  const { projectId } = await params;

  return <ProjectDetails projectId={projectId} />;
}

export default function ProjectDetailsPage({
  params,
}: ProjectDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-slate-400">
          Loading project...
        </div>
      }
    >
      <ProjectDetailsContent params={params} />
    </Suspense>
  );
}