import { useState } from "react";
import TopBar from "./components/layout/TopBar";
import FloatingToolbar, {
  type ToolType,
} from "./components/layout/FloatingToolbar";

import Canvas from "./components/canvas/Canvas";
import type { Note, NoteColor } from "./types/note";
import ZoomControls from "./components/ui/ZoomControls";

function App() {
  const [activeTool, setActiveTool] =
    useState<ToolType>("select");
  const [zoom, setZoom] = useState(1);
  const [notes, setNotes] = useState<Note[]>([]);

  const addNote = (x: number, y: number) => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      text: "",
      x,
      y,
      color: "yellow",
    };

  setNotes((prev) => [...prev, newNote]);
    setActiveTool("select");
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const updateNote = (id: string, text: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, text } : note
      )
    );
  };

  const moveNote = (id: string, x: number, y: number) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { ...note, x, y }
          : note
      )
    );
  };

  const changeNoteColor = (id: string, color: NoteColor) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, color } : note
      )
    );
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar boardName="Untitled Board" />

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
          onColorChange={changeNoteColor}
          zoom={zoom}
          onZoomChange={setZoom}
        />
      </div>
      <ZoomControls zoom={zoom} onZoomChange={setZoom}/>
    </div>
  );
}

export default App;
