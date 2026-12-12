import { configureStore } from "@reduxjs/toolkit";
import noteReducer from "../features/notes/noteSlices"
import boardReducer from "../features/board/boardSlices"

export const store = configureStore({
    reducer: {
        notes:noteReducer,
        board:boardReducer,
    },
});

// Type representing the complete Redux state
export type RootState = ReturnType<typeof store.getState>;

// Type representing Redux dispatch
export type AppDispatch = typeof store.dispatch;