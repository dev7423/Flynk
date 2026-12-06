import { prisma } from "../lib/prisma.js";

import type {
    CreateNoteInput,
    UpdateNoteInput,
} from "../validators/note.validator.js";

// GET: Fetch all notes of a board
export const getBoardNotesService = async (boardId: string) => {
    return await prisma.note.findMany({
        where: {
            boardId,
        },
        orderBy: {
            createdAt: "asc",
        },
    });
};

// POST: Create a note
export const createNoteService = async (
    boardId: string,
    data: CreateNoteInput
) => {
    // Check whether board exists
    const board = await prisma.board.findUnique({
        where: {
            id: boardId,
        },
    });

    if (!board) {
        return null;
    }

    // Create note
    return await prisma.note.create({
        data: {
            ...data,
            boardId,
        },
    });
};

// PATCH: Update a note
export const updateNoteService = async (
    noteId: string,
    data: UpdateNoteInput
) => {
    const existingNote = await prisma.note.findUnique({
        where: {
            id: noteId,
        },
    });

    if (!existingNote) {
        return null;
    }

    return await prisma.note.update({
        where: {
            id: noteId,
        },
        data,
    });
};

// DELETE: Delete a note
export const deleteNoteService = async (noteId: string) => {
    const existingNote = await prisma.note.findUnique({
        where: {
            id: noteId,
        },
    });

    if (!existingNote) {
        return false;
    }

    await prisma.note.delete({
        where: {
            id: noteId,
        },
    });

    return true;
};
