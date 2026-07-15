import { ToolOption } from "@/components/ToolPage";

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
  options?: ToolOption[];
}

export const tools: ToolConfig[] = [
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    description: "Combine multiple PDFs into one file. Drag to reorder.",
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
    description: "Extract pages or split every page into separate files.",
    icon: "Scissors",
    color: "bg-emerald-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
    options: [
      {
        name: "pages",
        label: "Page range (e.g. 1-3, 5, 7-10) or 'all' for entire PDF, or 'single' for separate files",
        type: "text",
        placeholder: "all",
        defaultValue: "all",
      },
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    description: "Reduce file size while preserving readable quality.",
    icon: "Minimize2",
    color: "bg-amber-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
    options: [
      {
        name: "level",
        label: "Compression Level",
        type: "select",
        defaultValue: "medium",
        choices: [
          { label: "Low — Fast, minimal size reduction", value: "low" },
          { label: "Medium — Balanced speed and compression", value: "medium" },
          { label: "High — Maximum size reduction", value: "high" },
        ],
      },
    ],
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    description: "Convert PDF to editable Word document (.docx).",
    icon: "FileText",
    color: "bg-blue-600",
    accept: ".pdf",
    multiple: false,
    category: "convert",
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    description: "Convert Word document (.docx) to PDF.",
    icon: "FileOutput",
    color: "bg-blue-700",
    accept: ".docx",
    multiple: false,
    category: "convert",
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    description: "Convert JPG/PNG images to PDF. Drag to reorder.",
    icon: "Image",
    color: "bg-rose-500",
    accept: ".jpg,.jpeg,.png,.webp",
    multiple: true,
    maxFiles: 20,
    category: "convert",
    options: [
      {
        name: "pageSize",
        label: "Page Size",
        type: "select",
        defaultValue: "a4",
        choices: [
          { label: "A4 (210 × 297 mm)", value: "a4" },
          { label: "Letter (8.5 × 11 in)", value: "letter" },
          { label: "Fit to image", value: "fit" },
        ],
      },
      {
        name: "orientation",
        label: "Orientation",
        type: "select",
        defaultValue: "auto",
        choices: [
          { label: "Auto (match image)", value: "auto" },
          { label: "Portrait", value: "portrait" },
          { label: "Landscape", value: "landscape" },
        ],
      },
      {
        name: "margin",
        label: "Margins",
        type: "select",
        defaultValue: "none",
        choices: [
          { label: "No margins", value: "none" },
          { label: "Small (0.5 inch)", value: "small" },
          { label: "Medium (1 inch)", value: "medium" },
          { label: "Large (1.5 inch)", value: "large" },
        ],
      },
    ],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    description: "Convert every page to high-quality JPG images.",
    icon: "ImageIcon",
    color: "bg-pink-500",
    accept: ".pdf",
    multiple: false,
    category: "convert",
    options: [
      {
        name: "dpi",
        label: "Resolution (DPI)",
        type: "select",
        defaultValue: "150",
        choices: [
          { label: "72 DPI — Low quality, small files", value: "72" },
          { label: "150 DPI — Standard quality", value: "150" },
          { label: "300 DPI — High quality, large files", value: "300" },
        ],
      },
      {
        name: "quality",
        label: "JPEG Quality",
        type: "range",
        defaultValue: "90",
        min: 10,
        max: 100,
      },
    ],
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    description: "Convert Word document (.docx) to PDF.",
    icon: "FileOutput",
    color: "bg-blue-700",
    accept: ".docx",
    multiple: false,
    category: "convert",
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    description: "Rotate all pages to any orientation.",
    icon: "RotateCw",
    color: "bg-cyan-500",
    accept: ".pdf",
    multiple: false,
    category: "modify",
    options: [
      {
        name: "angle",
        label: "Rotation angle",
        type: "select",
        defaultValue: "90",
        choices: [
          { label: "90° clockwise", value: "90" },
          { label: "180°", value: "180" },
          { label: "270° clockwise (90° counter-clockwise)", value: "270" },
        ],
      },
    ],
  },
  {
    slug: "unlock-pdf",
    name: "Unlock PDF",
    description: "Remove password protection from a PDF.",
    icon: "Unlock",
    color: "bg-yellow-500",
    accept: ".pdf",
    multiple: false,
    category: "security",
    options: [
      {
        name: "password",
        label: "Current password",
        type: "text",
        placeholder: "Enter the PDF password",
      },
    ],
  },
  {
    slug: "protect-pdf",
    name: "Protect PDF",
    description: "Add password encryption to a PDF.",
    icon: "Lock",
    color: "bg-violet-500",
    accept: ".pdf",
    multiple: false,
    category: "security",
    options: [
      {
        name: "password",
        label: "Set password",
        type: "text",
        placeholder: "Enter a password",
      },
    ],
  },
  {
    slug: "watermark-pdf",
    name: "Add Watermark",
    description: "Stamp text watermark on every page.",
    icon: "Stamp",
    color: "bg-teal-500",
    accept: ".pdf",
    multiple: false,
    category: "modify",
    options: [
      {
        name: "text",
        label: "Watermark text",
        type: "text",
        placeholder: "DRAFT",
        defaultValue: "DRAFT",
      },
      {
        name: "opacity",
        label: "Opacity",
        type: "range",
        defaultValue: "30",
        min: 5,
        max: 100,
      },
      {
        name: "fontSize",
        label: "Font size",
        type: "select",
        defaultValue: "48",
        choices: [
          { label: "Small (24px)", value: "24" },
          { label: "Medium (48px)", value: "48" },
          { label: "Large (72px)", value: "72" },
          { label: "Extra Large (96px)", value: "96" },
        ],
      },
      {
        name: "position",
        label: "Position",
        type: "select",
        defaultValue: "center",
        choices: [
          { label: "Center", value: "center" },
          { label: "Top-left", value: "top-left" },
          { label: "Top-right", value: "top-right" },
          { label: "Bottom-left", value: "bottom-left" },
          { label: "Bottom-right", value: "bottom-right" },
        ],
      },
    ],
  },
  {
    slug: "organize-pdf",
    name: "Organize PDF",
    description: "Rearrange, delete, duplicate, and rotate individual pages.",
    icon: "GripVertical",
    color: "bg-indigo-500",
    accept: ".pdf",
    multiple: false,
    category: "organize",
  },
  {
    slug: "ocr-pdf",
    name: "OCR PDF",
    description: "Extract searchable text from scanned PDFs using AI-powered OCR.",
    icon: "ScanText",
    color: "bg-slate-600",
    accept: ".pdf",
    multiple: false,
    category: "convert",
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
