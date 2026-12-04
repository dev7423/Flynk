import { X } from "lucide-react";
import type { Note, NoteColor } from "../../types/note";

interface StickyNoteProps {
    note: Note;
    onDelete: (id: string) => void;
    onUpdate: (id: string, text: string) => void;
    onColorChange: (id: string, color: NoteColor) => void;
}

const colorStyles = {
    yellow: "bg-yellow-200",
    pink: "bg-pink-200",
    blue: "bg-blue-200",
    green: "bg-green-200",
    purple: "bg-purple-200",
};

function StickyNote({ note, onDelete, onUpdate, onColorChange }: StickyNoteProps) {
    return (
        <div
            data-note-id={note.id}
            className={`absolute w-48 min-h-40 p-3 shadow-md rounded-sm ${colorStyles[note.color]}`}
            style={{ left: note.x, top: note.y }}
        >
            <div className="flex justify-end mb-2">
                <button
                    onClick={() => onDelete(note.id)}
                    onPointerDown={(event) => event.stopPropagation()}
                    className="text-gray-600 hover:text-red-600"
                >
                    <X size={16} />
                </button>
            </div>

            <textarea
                value={note.text}
                onChange={(event) => onUpdate(note.id, event.target.value)}
                onPointerDown={(event) => event.stopPropagation()}
                placeholder="Write something..."
                className="w-full h-28 resize-none bg-transparent outline-none text-gray-800 text-sm placeholder:text-gray-500 select-text"
            />
            <div className="flex gap-2 mt-2">
                {(["yellow", "pink", "blue", "green", "purple"] as NoteColor[]).map(
                    (color) => (
                        <button
                            key={color}
                            onClick={() => onColorChange(note.id, color)}
                            onPointerDown={(event) => event.stopPropagation()}
                            className={`w-5 h-5 rounded-full border ${note.color === color ? "border-gray-800" : "border-transparent"
                                } ${colorStyles[color]}`}
                            aria-label={`Change note color to ${color}`}
                        />
                    )
                )}
            </div>
        </div>
    );
}

export default StickyNote;