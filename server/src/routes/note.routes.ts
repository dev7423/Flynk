import { Router } from "express";
import { 
    getBoardNotes,
    createNote,
    updateNote,
    deleteNote,
 } from "../controllers/note.controller.js";

const router = Router();

router.get("/boards/:boardId/notes", getBoardNotes); // get all the notes  from a specific board
router.post("/boards/:boardId/notes",createNote); //creat a new sticky note
router.patch("/notes/:noteId", updateNote); // update the existing note
router.delete("/notes/:noteId", deleteNote); // deletes note

export default router;