import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
import type { Board } from "../../types/board.ts";

interface BoardState {
    board: Board | null;
    loading: boolean;
    error: string | null;
}

const initialState: BoardState = {
    board: null,
    loading: false,
    error: null,
};

// Async action to fetch the default board
export const fetchDefaultBoard = createAsyncThunk<
    Board,
    void,
    { rejectValue: string }
>(
    "board/fetchDefaultBoard",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/boards/default");

            return response.data.board as Board;
        } catch {
            return rejectWithValue("Failed to fetch board");
        }
    }
);

const boardSlice = createSlice({
    name: "board",
    initialState,

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(fetchDefaultBoard.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDefaultBoard.fulfilled, (state, action) => {
                state.loading = false;
                state.board = action.payload;
            })
            .addCase(fetchDefaultBoard.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Something went wrong";
            });
    },
});

export default boardSlice.reducer;
