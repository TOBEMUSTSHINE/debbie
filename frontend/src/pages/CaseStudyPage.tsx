import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import type { Project } from "../shared/types";
import { fetchProject } from "../lib/api";
import { track } from "../lib/analytics";

const Field = ({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) =>
  value ? (
    <div className="space-y-2">
      <h3 className="text-300 uppercase tracking-wide text-neutral-900 font-medium">
        {label}
      </h3>
      <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
        {value}
      </p>
    </div>
  ) : null;

export function CaseStudyPage() {
  const { slug } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetchProject(slug)
      .then((p) => {
        setProject(p);
        track({ eventType: "project_open", meta: { slug } });
      })
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container py-20">
        <p>{error}</p>
        <Link to="/work" className="text-neutral-900 underline">
          Back to work
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container py-20 text-neutral-600">Loading case study…</div>
    );
  }

  return (
    <article className="container tablet:px-10 laptop:px-20 py-16 space-y-10 max-w-4xl">
      <Link to="/work" className="text-neutral-900 font-medium hover:underline">
        ← All work
      </Link>
      <motion.header
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.4 }}
        className="space-y-4"
      >
        <p className="text-neutral-900 font-medium">
          {project.organization} · {project.dates}
        </p>
        <h1 className="text-800 laptop:text-900 font-bold font-['Integral_CF',_sans-serif] leading-tight">
          {project.title}
        </h1>
        {project.subtitle && (
          <p className="text-600 text-neutral-600">{project.subtitle}</p>
        )}
        <p className="text-500 text-neutral-500">{project.role}</p>
      </motion.header>

      <div className="space-y-8">
        <Field label="Context" value={project.context} />
        <Field label="Contribution" value={project.contribution} />
        <Field label="Strategy" value={project.strategy} />
        <Field label="Execution" value={project.execution} />
        <Field label="Outcome" value={project.outcome} />
        <Field label="Reflection" value={project.reflection} />
      </div>
    </article>
  );
}
