import { z } from "zod";

const optionalShortText = z
  .string()
  .trim()
  .max(60, "Keep this under 60 characters.")
  .optional()
  .transform((value) => value ?? "");

export const itemFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(120, "Title is too long."),
  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters.")
    .optional()
    .transform((value) => value ?? ""),
  status: optionalShortText,
  category: optionalShortText,
  priority: optionalShortText,
  due_date: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use YYYY-MM-DD or leave blank.")
    .optional()
    .transform((value) => value ?? ""),
});

export type ItemFormSchema = z.infer<typeof itemFormSchema>;
