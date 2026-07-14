export interface ToolConfig {
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  accept: string;
  multiple: boolean;
  minFiles?: number;
  maxFiles?: number;
  category: "convert" | "organize" | "modify" | "security";
}

export const tools: ToolConfig[] = [
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    description: "Combine multiple PDFs into one file",
    icon: "Layers",
    color: "bg-blue-500",
    accept: ".pdf",
    multiple: true,
    minFiles: 2,
    maxFiles: 20,
    category: "organize",
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    description: "Extract pages into a new PDF",
    icon: "Scissors",
    color: "bg-emerald-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    description: "Reduce file size without losing quality",
    icon: "Minimize2",
    color: "bg-amber-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    description: "Convert PDF to editable Word document",
    icon: "FileText",
    color: "bg-blue-600",
    accept: ".pdf",
    multiple: false,
    category: "convert",
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    description: "Convert Word document to PDF",
    icon: "FileOutput",
    color: "bg-blue-700",
    accept: ".doc,.docx",
    multiple: false,
    category: "convert",
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    description: "Convert JPG images to PDF",
    icon: "Image",
    color: "bg-rose-500",
    accept: ".jpg,.jpeg,.png,.webp",
    multiple: true,
    maxFiles: 20,
    category: "convert",
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    description: "Convert PDF pages to JPG images",
    icon: "ImageIcon",
    color: "bg-pink-500",
    accept: ".pdf",
    multiple: false,
    category: "convert",
  },
  {
    slug: "excel-to-pdf",
    name: "Excel to PDF",
    description: "Convert Excel spreadsheets to PDF",
    icon: "Table",
    color: "bg-green-600",
    accept: ".xls,.xlsx,.csv",
    multiple: false,
    category: "convert",
  },
  {
    slug: "powerpoint-to-pdf",
    name: "PowerPoint to PDF",
    description: "Convert PowerPoint presentations to PDF",
    icon: "Presentation",
    color: "bg-orange-500",
    accept: ".ppt,.pptx",
    multiple: false,
    category: "convert",
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    description: "Rotate PDF pages to any orientation",
    icon: "RotateCw",
    color: "bg-cyan-500",
    accept: ".pdf",
    multiple: false,
    category: "modify",
  },
  {
    slug: "unlock-pdf",
    name: "Unlock PDF",
    description: "Remove password protection from PDF",
    icon: "Unlock",
    color: "bg-yellow-500",
    accept: ".pdf",
    multiple: false,
    category: "security",
  },
  {
    slug: "protect-pdf",
    name: "Protect PDF",
    description: "Add password protection to PDF",
    icon: "Lock",
    color: "bg-violet-500",
    accept: ".pdf",
    multiple: false,
    category: "security",
  },
  {
    slug: "watermark-pdf",
    name: "Add Watermark",
    description: "Stamp text watermark on every page",
    icon: "Stamp",
    color: "bg-teal-500",
    accept: ".pdf",
    multiple: false,
    category: "modify",
  },
  {
    slug: "organize-pdf",
    name: "Organize PDF",
    description: "Reorder and manage PDF pages",
    icon: "GripVertical",
    color: "bg-indigo-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
  },
  {
    slug: "ocr-pdf",
    name: "OCR PDF",
    description: "Extract text from scanned PDFs",
    icon: "ScanText",
    color: "bg-slate-600",
    accept: ".pdf",
    multiple: false,
    category: "convert",
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);

export const categories = [
  { id: "convert", name: "Convert", description: "Transform files between formats" },
  { id: "organize", name: "Organize", description: "Merge, split, and manage pages" },
  { id: "modify", name: "Modify", description: "Edit and annotate PDFs" },
  { id: "security", name: "Security", description: "Protect and unlock documents" },
] as const;
