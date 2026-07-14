import type { MetadataRoute } from "next";

const BASE_URL = "https://pdftool.sbs";

const tools = [
  "merge-pdf", "split-pdf", "compress-pdf", "pdf-to-word", "word-to-pdf",
  "jpg-to-pdf", "pdf-to-jpg", "excel-to-pdf", "powerpoint-to-pdf",
  "rotate-pdf", "unlock-pdf", "protect-pdf", "watermark-pdf", "organize-pdf", "ocr-pdf",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const toolUrls = tools.map((slug) => ({
    url: `${BASE_URL}/tools/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const staticPages = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${BASE_URL}/pricing`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${BASE_URL}/terms`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.2 },
  ];

  return [...staticPages, ...toolUrls];
}
