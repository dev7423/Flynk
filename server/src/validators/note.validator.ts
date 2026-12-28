import { z } from "zod";

// Validation for creating a note
export const createNoteSchema = z.object({
    text: z.string().max(5000).optional(),
    x: z.number().finite().optional(),
    y: z.number().finite().optional(),
    color: z.string().min(1).max(30).optional(),
    width: z.number().positive().finite().optional(),
    height: z.number().positive().finite().optional(),   
});

// Validation for updating a note
export const updateNoteSchema = createNoteSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field is required",
        }
    );

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;