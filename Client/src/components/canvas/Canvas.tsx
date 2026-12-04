import { useRef, useEffect } from "react";
import type { MouseEvent, PointerEvent,WheelEvent } from "react";
import type { ToolType } from "../layout/FloatingToolbar";
import type { Note, NoteColor } from "../../types/note";
import StickyNote from "./StickyNote";

interface CanvasProps {
    notes: Note[];
    activeTool: ToolType;
    zoom: number;
    onAddNote: (x: number, y: number) => void;
    onDeleteNote: (id: string) => void;
    onUpdateNote: (id: string, text: string) => void;
    onMoveNote: (id: string, x: number, y: number) => void;
    onColorChange: (id: string, color: NoteColor) => void;
    onZoomChange: (zoom: number) => void;
}

interface PanInfo {
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
}

interface DragInfo {
    id: string;
    offsetX: number;
    offsetY: number;
}

const Canvas = ({
    notes,
    activeTool,
    onAddNote,
    onDeleteNote,
    onUpdateNote,
    onMoveNote,
    onColorChange,
    zoom,
    onZoomChange
}: CanvasProps) => {
    const dragRef = useRef<DragInfo | null>(null);
    const panRef = useRef<PanInfo | null>(null);
    const spacePressedRef = useRef(false);

    const handleCanvasClick = (event: MouseEvent<HTMLDivElement>) => {
        if (activeTool !== "sticky") return;

        const target = event.target as HTMLElement;

        // Don't create a note when clicking an existing note.
        if (target.closest("[data-note-id]")) return;

        const rect = event.currentTarget.getBoundingClientRect();

        const x =
            (event.clientX - rect.left + event.currentTarget.scrollLeft) / zoom;

        const y =
            (event.clientY - rect.top + event.currentTarget.scrollTop) / zoom;

        onAddNote(x, y);
    };

    // Start dragging
    const handlePointerDown = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        // Start panning
        if (event.button === 1 || (event.button === 0 && spacePressedRef.current)) {
            event.preventDefault();

            panRef.current = {
                startX: event.clientX,
                startY: event.clientY,
                scrollLeft: event.currentTarget.scrollLeft,
                scrollTop: event.currentTarget.scrollTop,
            };

            event.currentTarget.setPointerCapture(event.pointerId);
            return;
        }

        if (activeTool !== "select") return;

        const target = event.target as HTMLElement;

        const noteElement = target.closest("[data-note-id]") as HTMLElement | null;

        if (!noteElement) return;

        // Don't start dragging when clicking the textarea or delete button.
        if (target.closest("textarea, button")) return;


        const rect = noteElement.getBoundingClientRect();

        dragRef.current = {
            id: noteElement.dataset.noteId!,
            offsetX: (event.clientX - rect.left) / zoom,
            offsetY: (event.clientY - rect.top) / zoom,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    // Move note
    const handlePointerMove = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        if (panRef.current) {
            const { startX, startY, scrollLeft, scrollTop } = panRef.current;

            const deltaX = event.clientX - startX;
            const deltaY = event.clientY - startY;

            event.currentTarget.scrollLeft = scrollLeft - deltaX;
            event.currentTarget.scrollTop = scrollTop - deltaY;

            return;
        }
        if (!dragRef.current) return;

        const canvas = event.currentTarget;
        const canvasRect = canvas.getBoundingClientRect();

        const { id, offsetX, offsetY } = dragRef.current;

        const x =
            (event.clientX - canvasRect.left +
                event.currentTarget.scrollLeft) / zoom - offsetX;

        const y =
            (event.clientY - canvasRect.top +
                event.currentTarget.scrollTop) / zoom - offsetY;

        onMoveNote(id, x, y);
    };

    // Stop dragging
    const handlePointerUp = () => {
        panRef.current = null;
        dragRef.current = null;
    };

    const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
        // if (!event.ctrlKey) return;

        event.preventDefault();

        const change = event.deltaY < 0 ? 0.1 : -0.1;

        onZoomChange(
            Math.min(2, Math.max(0.25, zoom + change))
        );
    };


    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.code === "Space") {
                spacePressedRef.current = true;
                event.preventDefault();
            }
        };

        const handleKeyUp = (event: KeyboardEvent) => {
            if (event.code === "Space") {
                spacePressedRef.current = false;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);

    return (
        <main
            onClick={handleCanvasClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            className={`relative w-full h-full overflow-auto select-none
        bg-[#fafafa]
        bg-[radial-gradient(circle,_#d1d5db_1px,_transparent_1px)]
        [background-size:22px_22px]
        ${activeTool === "sticky" ? "cursor-crosshair" : ""}
      `}
        >
            <div
                className="relative 
                w-[3000px] h-[2000px]
                "
                style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "0 0",
                }}
            >
                {notes.map((note) => (
                    <StickyNote                                                                                                                                                                
                        key={note.id}
                        note={note}
                        onDelete={onDeleteNote}
                        onUpdate={onUpdateNote}
                        onColorChange={onColorChange}
                    />
                ))}
            </div>
        </main>
    );
};

export default Canvas;
