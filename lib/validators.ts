import { z } from "zod";

/** Limits from the brief (section 10). */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  message: { min: 10, max: 2000 },
} as const;

export type ContactErrors = { name: string; email: string; message: string };

/** Contact form schema. Error text comes from content, so the schema is built from it. */
export function contactSchema(errors: ContactErrors) {
  const { name, message } = CONTACT_LIMITS;
  return z.object({
    name: z.string().trim().min(name.min, errors.name).max(name.max, errors.name),
    email: z.string().trim().pipe(z.email(errors.email)),
    message: z.string().trim().min(message.min, errors.message).max(message.max, errors.message),
  });
}

export type ContactInput = z.infer<ReturnType<typeof contactSchema>>;

/** Validates, returning the cleaned values or one message per invalid field. */
export function validateContact(
  values: Record<keyof ContactInput, string>,
  errors: ContactErrors,
): { ok: true; data: ContactInput } | { ok: false; errors: Partial<Record<keyof ContactInput, string>> } {
  const result = contactSchema(errors).safeParse(values);
  if (result.success) return { ok: true, data: result.data };
  const fieldErrors: Partial<Record<keyof ContactInput, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactInput;
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, errors: fieldErrors };
}
