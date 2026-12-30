import { useState,useEffect } from "react";
import TopBar from "./components/layout/TopBar";
import FloatingToolbar, {
  type ToolType,
} from "./components/layout/FloatingToolbar";

import Canvas from "./components/canvas/Canvas";
import type {NoteColor } from "./types/note";
import ZoomControls from "./components/ui/ZoomControls";
// import { useAppSelector } from "./app/hooks";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { fetchDefaultBoard } from "./features/board/boardSlices.ts";
import {
  fetchNotes,
  createNote,
  deleteNoteById,
  updateNoteById,
  moveNoteById,
  changeNoteColorById,
  resizeNoteById,
} from "./features/notes/noteSlices.ts";

function App() {
  const [activeTool, setActiveTool] = useState<ToolType>("select");
  const [camera, setCamera] = useState({
    x: 0,
    y: 0,
    zoom: 1,
  });

  const dispatch = useAppDispatch();
  const notes = useAppSelector((state) => state.notes.notes);
  const boardState = useAppSelector((state) => state.board);
  

  const { board} = useAppSelector(
    (state) => state.board
  );

  useEffect(() => {
    dispatch(fetchDefaultBoard());
  }, [dispatch]);

  useEffect(() => {
    if (boardState.board?.id) {
      dispatch(fetchNotes(boardState.board.id));
    }
  }, [boardState.board?.id, dispatch]);


  const addNote = (x: number, y: number) => {
    if (!boardState.board?.id) return;

    dispatch(
      createNote({
        boardId: boardState.board.id,
        data: {
          text: "",
          x,
          y,
          color: "yellow",
        },
      })
    );

    setActiveTool("select");
  };

  const deleteNote = (id: string) => {
    dispatch(deleteNoteById(id));
  };
  const updateNote = (id: string, text: string) => {
    dispatch(
      updateNoteById({
        noteId: id,
        data: { text },
      })
    );
  };
  const moveNote = (id: string, x: number, y: number) => {
    dispatch(
      moveNoteById({
        noteId: id,
        data: { x, y },
      })
    );
  };
  const resizeNote = (id: string, width: number, height: number) => {
    dispatch(
      resizeNoteById({
        noteId: id,
        data: { width, height },
      })
    );
  };
  const changeNoteColor = (id: string, color: NoteColor) => {
    dispatch(
      changeNoteColorById({
        noteId: id,
        color,
      })
    );
  };
  

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar boardName={board?.name ??"Untitled Board"} />

      <div className="flex-1 relative overflow-hidden">
        <FloatingToolbar
          activeTool={activeTool}
          onToolChange={setActiveTool}
        />

        <Canvas
          notes={notes}
          activeTool={activeTool}
          onAddNote={addNote}
          onDeleteNote={deleteNote}
          onUpdateNote={updateNote}
          onMoveNote={moveNote}
          onResizeNote={resizeNote}
          onColorChange={changeNoteColor}
          zoom={camera.zoom}
          onZoomChange={(newZoom) =>
            setCamera((prev) => ({
              ...prev,
              zoom: newZoom,
            }))
          }
          cameraX={camera.x}
          cameraY={camera.y}
          onCameraPositionChange={(x, y) =>
            setCamera((prev) => ({
              ...prev,
              x,
              y,
            }))
          }
        />
      </div>
      <ZoomControls
        zoom={camera.zoom}
        onZoomChange={(newZoom) =>
          setCamera((prev) => ({
            ...prev,
            zoom: newZoom,
          }))
        }
      />
    </div>
  );
}

export default App;
