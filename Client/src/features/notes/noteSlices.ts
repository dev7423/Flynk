
import {
    createSlice,
    createAsyncThunk,
    type PayloadAction,
} from "@reduxjs/toolkit";

import type { Note } from "../../types/note";
import api from "../../services/api";

interface NoteState {
    notes: Note[];
    loading: boolean;
    error: string | null;

    pendingDeletes: Record<
        string,
        { note: Note; index: number }
    >;
    pendingUpdates: Record<
        string,
        {
            noteId: string;
            previousText: string;
            updatedText: string;
        }
    >;
    pendingMoves: Record<
        string,
        {
            noteId: string;
            previousX: number;
            previousY: number;
            updatedX: number;
            updatedY: number;
        }
    >;
    pendingColors: Record<
        string,
        {
            noteId: string;
            previousColor: Note["color"];
            updatedColor: Note["color"];
        }
    >;
    pendingResizes: Record<string, PendingResize>;
}

interface PendingResize {
    noteId: string;
    previousWidth: number;
    previousHeight: number;
    updatedWidth: number;
    updatedHeight: number;
}

const initialState: NoteState = {
    notes: [],
    loading: false,
    error: null,
    pendingDeletes: {},
    pendingUpdates: {},
    pendingMoves:{},
    pendingColors: {},
    pendingResizes: {},
};

interface CreateNotePayload {
    boardId: string;
    data: {
        text: string;
        x: number;
        y: number;
        color: Note["color"];
        width?: number;
        height?: number;
    };
}

interface UpdateNotePayload {
    noteId: string;
    data: {
        text: string;
    };
}

interface MoveNotePayload {
    noteId: string;
    data: {
        x: number;
        y: number;
    };
}

interface ResizeNotePayload {
    noteId: string;
    data: {
        width: number;
        height: number;
    };
}

interface ChangeNoteColorPayload {
    noteId: string;
    color: Note["color"];
}

// Fetch all notes belonging to a board
export const fetchNotes = createAsyncThunk<
    Note[],
    string,
    { rejectValue: string }
>(
    "notes/fetchNotes",
    async (boardId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/boards/${boardId}/notes`);

            return response.data.notes as Note[];
        } catch {
            return rejectWithValue("Failed to fetch notes");
        }
    }
);

export const createNote = createAsyncThunk<
    Note,
    CreateNotePayload,
    { rejectValue: string }
>(
    "notes/createNote",
    async ({ boardId, data }, { rejectWithValue }) => {
        try {
            const response = await api.post(
                `/boards/${boardId}/notes`,
                data
            );

            return response.data.note as Note;
        } catch {
            return rejectWithValue("Failed to create note");
        }
    }
);

export const deleteNoteById = createAsyncThunk<
    void,
    string,
    { rejectValue: string }
>(
    "notes/deleteNote",
    async (noteId, { rejectWithValue }) => {
        try {
            await api.delete(`/notes/${noteId}`);
        } catch {
            return rejectWithValue("Failed to delete note");
        }
    }
);

export const updateNoteById = createAsyncThunk<
    void,
    UpdateNotePayload,
    { rejectValue: string }
>(
    "notes/updateNote",
    async ({ noteId, data }, { rejectWithValue }) => {
        try {
            await api.patch(`/notes/${noteId}`, data);
        } catch {
            return rejectWithValue("Failed to update note");
        }
    }
);

export const moveNoteById = createAsyncThunk<
    void,
    MoveNotePayload,
    { rejectValue: string }
>(
    "notes/moveNote",
    async ({ noteId, data }, { rejectWithValue }) => {
        try {
            await api.patch(`/notes/${noteId}`, data);
        } catch {
            return rejectWithValue("Failed to move note");
        }
    }
);

export const resizeNoteById = createAsyncThunk<
    void,
    ResizeNotePayload,
    { rejectValue: string }
>(
    "notes/resizeNote",
    async ({ noteId, data }, { rejectWithValue }) => {
        try {
            await api.patch(`/notes/${noteId}`, data);
        } catch {
            return rejectWithValue("Failed to resize note");
        }
    }
);
 
export const changeNoteColorById = createAsyncThunk<
    void,
    ChangeNoteColorPayload,
    { rejectValue: string }
>(
    "notes/changeNoteColor",
    async ({ noteId, color }, { rejectWithValue }) => {
        try {
            await api.patch(`/notes/${noteId}`, { color });
        } catch {
            return rejectWithValue("Failed to change note color");
        }
    }
);

const noteSlice = createSlice({
    name: "notes",
    initialState,
    reducers: {
        addNote: (state, action: PayloadAction<Note>) => {
            state.notes.push(action.payload);
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchNotes.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchNotes.fulfilled, (state, action) => {
                state.loading = false;
                state.notes = action.payload;
            })
            .addCase(fetchNotes.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Something went wrong";
            })
            // Immediately add a temporary note
            .addCase(createNote.pending, (state, action) => {
                const { boardId, data } = action.meta.arg;

                const now = new Date().toISOString();

                const temporaryNote: Note = {
                    id: `temp-${action.meta.requestId}`,
                    boardId,
                    text: data.text,
                    x: data.x,
                    y: data.y,
                    width: data.width ?? 192,
                    height: data.height ?? 160,
                    color: data.color,
                    createdAt: now,
                    updatedAt: now,
                };

                state.notes.push(temporaryNote);
            })

            // Replace temporary note with database note
            .addCase(createNote.fulfilled, (state, action) => {
                const temporaryId = `temp-${action.meta.requestId}`;

                const index = state.notes.findIndex(
                    (note) => note.id === temporaryId
                );

                if (index !== -1) {
                    state.notes[index] = action.payload;
                }
            })

            // Remove temporary note if API request fails
            .addCase(createNote.rejected, (state, action) => {
                const temporaryId = `temp-${action.meta.requestId}`;

                state.notes = state.notes.filter(
                    (note) => note.id !== temporaryId
                );

                state.error = action.payload ?? "Failed to create note";
            })
            
            
            // Immediately remove note from Redux
            .addCase(deleteNoteById.pending, (state, action) => {
                const noteId = action.meta.arg;

                const index = state.notes.findIndex(
                    (note) => note.id === noteId
                );

                if (index !== -1) {
                    const [deletedNote] = state.notes.splice(index, 1);

                    state.pendingDeletes[noteId] = {
                        note: deletedNote,
                        index,
                    };
                }
            })

            // Deletion successful
            .addCase(deleteNoteById.fulfilled, (state, action) => {
                const noteId = action.meta.arg;

                delete state.pendingDeletes[noteId];
            })

            // Deletion failed: restore note
            .addCase(deleteNoteById.rejected, (state, action) => {
                const noteId = action.meta.arg;

                const deleted = state.pendingDeletes[noteId];

                if (deleted) {
                    state.notes.splice(deleted.index, 0, deleted.note);
                    delete state.pendingDeletes[noteId];
                }

                state.error = action.payload ?? "Failed to delete note";
            })

            // Update text immediately
            .addCase(updateNoteById.pending, (state, action) => {
                const { noteId, data } = action.meta.arg;

                const note = state.notes.find(
                    (note) => note.id === noteId
                );

                if (note) {
                    state.pendingUpdates[action.meta.requestId] = {
                        noteId,
                        previousText: note.text,
                        updatedText: data.text,
                    };

                    note.text = data.text;
                }
            })

            // Update successful
            .addCase(updateNoteById.fulfilled, (state, action) => {
                delete state.pendingUpdates[action.meta.requestId];
            })

            // Restore previous text if update fails
            .addCase(updateNoteById.rejected, (state, action) => {
                const pending = state.pendingUpdates[action.meta.requestId];

                if (pending) {
                    const note = state.notes.find(
                        (note) => note.id === pending.noteId
                    );

                    if (note && note.text === pending.updatedText) {
                        note.text = pending.previousText;
                    }

                    delete state.pendingUpdates[action.meta.requestId];
                }

                state.error = action.payload ?? "Failed to update note";
            })

            // Move note immediately
            .addCase(moveNoteById.pending, (state, action) => {
                const { noteId, data } = action.meta.arg;

                const note = state.notes.find(
                    (note) => note.id === noteId
                );

                if (note) {
                    state.pendingMoves[action.meta.requestId] = {
                        noteId,
                        previousX: note.x,
                        previousY: note.y,
                        updatedX: data.x,
                        updatedY: data.y,
                    };

                    note.x = data.x;
                    note.y = data.y;
                }
            })

            // Move successful
            .addCase(moveNoteById.fulfilled, (state, action) => {
                delete state.pendingMoves[action.meta.requestId];
            })

            // Restore position if request fails
            .addCase(moveNoteById.rejected, (state, action) => {
                const pending = state.pendingMoves[action.meta.requestId];

                if (pending) {
                    const note = state.notes.find(
                        (note) => note.id === pending.noteId
                    );

                    if (
                        note &&
                        note.x === pending.updatedX &&
                        note.y === pending.updatedY
                    ) {
                        note.x = pending.previousX;
                        note.y = pending.previousY;
                    }

                    delete state.pendingMoves[action.meta.requestId];
                }

                state.error = action.payload ?? "Failed to move note";
            })
            // Change color immediately
            .addCase(changeNoteColorById.pending, (state, action) => {
                const { noteId, color } = action.meta.arg;

                const note = state.notes.find(
                    (note) => note.id === noteId
                );

                if (note) {
                    state.pendingColors[action.meta.requestId] = {
                        noteId,
                        previousColor: note.color,
                        updatedColor: color,
                    };

                    note.color = color;
                }
            })

            // Color update successful
            .addCase(changeNoteColorById.fulfilled, (state, action) => {
                delete state.pendingColors[action.meta.requestId];
            })

            // Restore previous color if request fails
            .addCase(changeNoteColorById.rejected, (state, action) => {
                const pending = state.pendingColors[action.meta.requestId];

                if (pending) {
                    const note = state.notes.find(
                        (note) => note.id === pending.noteId
                    );

                    if (note && note.color === pending.updatedColor) {
                        note.color = pending.previousColor;
                    }

                    delete state.pendingColors[action.meta.requestId];
                }

                state.error = action.payload ?? "Failed to change note color";
            })
            
            .addCase(resizeNoteById.pending, (state, action) => {
                const { noteId, data } = action.meta.arg;

                const note = state.notes.find((note) => note.id === noteId);

                if (!note) return;

                state.pendingResizes[action.meta.requestId] = {
                    noteId,
                    previousWidth: note.width,
                    previousHeight: note.height,
                    updatedWidth: data.width,
                    updatedHeight: data.height,
                };

                note.width = data.width;
                note.height = data.height;
            })
            .addCase(resizeNoteById.fulfilled, (state, action) => {
                delete state.pendingResizes[action.meta.requestId];
            })
            .addCase(resizeNoteById.rejected, (state, action) => {
                const pending = state.pendingResizes[action.meta.requestId];

                if (!pending) return;

                const note = state.notes.find(
                    (note) => note.id === pending.noteId
                );

                if (
                    note &&
                    note.width === pending.updatedWidth &&
                    note.height === pending.updatedHeight
                ) {
                    note.width = pending.previousWidth;
                    note.height = pending.previousHeight;
                }

                delete state.pendingResizes[action.meta.requestId];

                state.error = action.payload ?? "Failed to resize note";
            });
            
                        
    },
});

export const { addNote } = noteSlice.actions;

export default noteSlice.reducer;
