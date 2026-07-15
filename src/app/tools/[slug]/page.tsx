import { use } from "react";
import { notFound } from "next/navigation";
import { toolBySlug } from "@/lib/tools-config";
import ToolPage from "@/components/ToolPage";

export default function ToolRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const tool = toolBySlug(slug);

  if (!tool) return notFound();

  return (
    <ToolPage
      slug={tool.slug}
      title={tool.name}
      description={tool.description}
      accept={tool.accept}
      multiple={tool.multiple}
      maxFiles={tool.maxFiles}
      options={tool.options}
    />
  );
}
