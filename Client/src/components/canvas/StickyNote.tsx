
import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Note, NoteColor } from "../../types/note";

interface StickyNoteProps {
    note: Note;
    onDelete: (id: string) => void;
    onUpdate: (id: string, text: string) => void;
    onColorChange: (id: string, color: NoteColor) => void;
    position?: { x: number; y: number };
    width?: number;
    height?: number;
}

const colorStyles = {
    yellow: "bg-yellow-200",
    pink: "bg-pink-200",
    blue: "bg-blue-200",
    green: "bg-green-200",
    purple: "bg-purple-200",
};

function StickyNote({
    note,
    onDelete,
    onUpdate,
    onColorChange,
    position,
    width,
    height,
}: StickyNoteProps) {
    const [text, setText] = useState(note.text);

    // Sync local text when note changes externally
    useEffect(() => {
        setText(note.text);
    }, [note.id, note.text]);

    // Save after 500ms without typing
    useEffect(() => {
        if (text === note.text) return;

        const timer = setTimeout(() => {
            onUpdate(note.id, text);
        }, 500);

        return () => clearTimeout(timer);
    }, [text, note.id, note.text, onUpdate]);

    return (
        <div
            className="absolute"
            style={{
                left: position?.x ?? note.x,
                top: position?.y ?? note.y,
            }}
        >
            <div
                data-note-id={note.id}
                className={`relative flex flex-col box-border p-3 
                shadow-[2px_3px_8px_rgba(0,0,0,0.12)]
                hover:shadow-[4px_6px_14px_rgba(0,0,0,0.18)]
                transition-shadow duration-200
                 rounded-sm ${colorStyles[note.color]}`}
                style={{
                    width: width ?? note.width,
                    height: height ?? note.height,
                }}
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
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onPointerDown={(event) => event.stopPropagation()}
                    placeholder="Write something..."
                    className="flex-1 min-h-0 w-full resize-none bg-transparent outline-none text-gray-800 text-sm placeholder:text-gray-500 select-text"
                />

                <div className="flex gap-2 mt-auto pt-2">
                    {(["yellow", "pink", "blue", "green", "purple"] as NoteColor[]).map(
                        (color) => (
                            <button
                                key={color}
                                onClick={() => onColorChange(note.id, color)}
                                onPointerDown={(event) => event.stopPropagation()}
                                className={`w-5 h-5 rounded-full border ${note.color === color
                                    ? "border-gray-800"
                                    : "border-transparent"
                                    } ${colorStyles[color]}`}
                                aria-label={`Change note color to ${color}`}
                            />
                        )
                    )}
                </div>
                <div
                    data-resize-handle
                    className="absolute bottom-1 right-1 h-4 w-4 cursor-nwse-resize rounded-sm hover:bg-black/10"
                />    
            </div>
        </div>

    );
}

export default StickyNote;
