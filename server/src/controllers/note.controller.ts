import { Request, Response } from "express";

import {
    createNoteSchema,
    updateNoteSchema,
    type CreateNoteInput,
    type UpdateNoteInput,  
} from "../validators/note.validator.js";

import {
    getBoardNotesService,
    createNoteService,
    updateNoteService,
    deleteNoteService,
} from "../services/note.service.js";

export const getBoardNotes = async (
    req: Request<{ boardId: string }>,
    res: Response
) => {
    try {
        const { boardId } = req.params;

        const notes = await getBoardNotesService(boardId);

        return res.status(200).json({
            success: true,
            notes,
        });
    } catch (error) {
        console.error("Error fetching notes:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notes",
        });
    }
};

export const createNote = async (
    req: Request<{ boardId: string }, {}, CreateNoteInput>,
    res: Response
) => {
    try {
        const { boardId } = req.params;

        // Validate incoming data
        const validation = createNoteSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid note data",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const note = await createNoteService(boardId, validation.data);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Board not found",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Note created successfully",
            note,
        });
    } catch (error) {
        console.error("Error creating note:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create note",
        });
    }
};

export const updateNote = async (
    req: Request<{ noteId: string }, {}, UpdateNoteInput>,
    res: Response
) => {
    try {
        const { noteId } = req.params;

        // Validate incoming data
        const validation = updateNoteSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid update data",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const updatedNote = await updateNoteService(
            noteId,
            validation.data
        );

        if (!updatedNote) {
            return res.status(404).json({
                success: false,
                message: "Note not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Note updated successfully",
            note: updatedNote,
        });
    } catch (error) {
        console.error("Error updating note:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update note",
        });
    }
};

export const deleteNote = async (
    req: Request<{ noteId: string }>,
    res: Response
) => {
    try {
        const { noteId } = req.params;

        // Check whether note exists
        const deleted = await deleteNoteService(noteId);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Note not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Note deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting note:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete note",
        });
    }
};