import { useRef, useEffect, useState } from "react";
import type { MouseEvent, PointerEvent} from "react";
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
    onResizeNote: (id: string, width: number, height: number) => void;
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
    x: number;
    y: number;
    moved: boolean;
}

interface ResizeInfo {
    id: string;
    startX: number;
    startY: number;
    width: number;
    height: number;
}

const Canvas = ({
    notes,
    activeTool,
    onAddNote,
    onDeleteNote,
    onUpdateNote,
    onMoveNote,
    onResizeNote,
    onColorChange,
    zoom,
    onZoomChange
}: CanvasProps) => {
    const dragRef = useRef<DragInfo | null>(null);
    const panRef = useRef<PanInfo | null>(null);
    const spacePressedRef = useRef(false);
    const canvasRef = useRef<HTMLElement | null>(null);
    const resizeRef = useRef<ResizeInfo | null>(null);

    const [resizeSize, setResizeSize] = useState<{
        id: string;
        width: number;
        height: number;
    } | null>(null);

    const [dragPosition, setDragPosition] = useState<{
        id: string;
        x: number;
        y: number;
    } | null>(null);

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
        console.log("Pointer down:", event.target);
        // Start panning
        if (event.button === 1 || (event.button === 0 && spacePressedRef.current)) {
            console.log("Canvas panning started");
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

        event.preventDefault();


        const rect = noteElement.getBoundingClientRect();

        const noteId = noteElement.dataset.noteId!;

        const note = notes.find((item) => item.id === noteId);

        if (!note) return;

        // Check if the user clicked the resize handle
        if (target.closest("[data-resize-handle]")) {
            event.preventDefault();

            resizeRef.current = {
                id: noteId,
                startX: event.clientX,
                startY: event.clientY,
                width: note.width,
                height: note.height,
            };

            event.currentTarget.setPointerCapture(event.pointerId);
            return;
        }

        console.log("Note dragging started");
        dragRef.current = {
            id: noteId,
            offsetX: (event.clientX - rect.left) / zoom,
            offsetY: (event.clientY - rect.top) / zoom,
            x: note.x,
            y: note.y,
            moved: false,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    // Move note
    const handlePointerMove = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        console.log("Pointer move:", event.clientX, event.clientY);
        if (panRef.current) {
            const { startX, startY, scrollLeft, scrollTop } = panRef.current;

            const deltaX = event.clientX - startX;
            const deltaY = event.clientY - startY;

            event.currentTarget.scrollLeft = scrollLeft - deltaX;
            event.currentTarget.scrollTop = scrollTop - deltaY;

            return;
        }
        // Handle note resizing
        if (resizeRef.current) {
            const { id, startX, startY, width, height } = resizeRef.current;

            const newWidth = Math.max(
                120,
                width + (event.clientX - startX) / zoom
            );

            const newHeight = Math.max(
                100,
                height + (event.clientY - startY) / zoom
            );

            setResizeSize({
                id,
                width: newWidth,
                height: newHeight,
            });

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

        dragRef.current.x = x;
        dragRef.current.y = y;
        dragRef.current.moved = true;

        setDragPosition({ id, x, y });
    };

    // Stop dragging
    const handlePointerUp = () => {
        console.log("Pointer up");
        // Finish resizing
        if (resizeRef.current) {
            if (resizeSize) {
                const { id, width, height } = resizeSize;
                onResizeNote(id, width, height);
            }

            resizeRef.current = null;
            setResizeSize(null);
            return;
        }

        if (panRef.current) {
            panRef.current = null;
            return;
        }

        if (dragRef.current) {
            const { id, x, y, moved } = dragRef.current;

            if (moved) {
                onMoveNote(id, x, y);
            }
        }

        dragRef.current = null;
        setDragPosition(null);
    };

    // const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    //     // if (!event.ctrlKey) return;

    //     event.preventDefault();

    //     const change = event.deltaY < 0 ? 0.1 : -0.1;

    //     onZoomChange(
    //         Math.min(2, Math.max(0.25, zoom + change))
    //     );
    // };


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


    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
        canvas.scrollTop = (canvas.scrollHeight - canvas.clientHeight) / 2;
    }, []);


    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleWheel = (event: globalThis.WheelEvent) => {
            event.preventDefault();

            const change = event.deltaY < 0 ? 0.1 : -0.1;

            onZoomChange(
                Math.min(2, Math.max(0.25, zoom + change))
            );
        };

        canvas.addEventListener("wheel", handleWheel, {
            passive: false,
        });

        return () => {
            canvas.removeEventListener("wheel", handleWheel);
        };
    }, [zoom, onZoomChange]);

    return (
        <main
            onClick={handleCanvasClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            // onWheel={handleWheel}
            ref={canvasRef}
            className={`relative w-full h-full overflow-auto select-none touch-none
        bg-[#fafafa]
        bg-[radial-gradient(circle,_#d1d5db_1px,_transparent_1px)]
        [background-size:22px_22px]
        ${activeTool === "sticky" ? "cursor-crosshair" : ""}
      `}
        >
            <div
                className="relative 
                w-[6000px] h-[4000px]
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
                        position={
                            dragPosition?.id === note.id
                                ? { x: dragPosition.x, y: dragPosition.y }
                                : undefined
                        }
                        width={
                            resizeSize?.id === note.id
                                ? resizeSize.width
                                : undefined
                        }
                        height={
                            resizeSize?.id === note.id
                                ? resizeSize.height
                                : undefined
                        }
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
