import { Minus, Plus, Maximize } from "lucide-react";

interface ZoomControlsProps {
    zoom: number;
    onZoomChange: (zoom: number) => void;
}

function ZoomControls({ zoom, onZoomChange }: ZoomControlsProps) {
    return (
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-lg border bg-white p-2 shadow-md">
            <button
                onClick={() => onZoomChange(Math.max(0.25, zoom - 0.1))}
                className="rounded p-1 hover:bg-gray-100"
                aria-label="Zoom out"
            >
                <Minus size={18} />
            </button>

            <span className="w-12 text-center text-sm">
                {Math.round(zoom * 100)}%
            </span>

            <button
                onClick={() => onZoomChange(Math.min(2, zoom + 0.1))}
                className="rounded p-1 hover:bg-gray-100"
                aria-label="Zoom in"
            >
                <Plus size={18} />
            </button>

            <button
                onClick={() => onZoomChange(1)}
                className="rounded p-1 hover:bg-gray-100"
                aria-label="Reset zoom"
            >
                <Maximize size={18} />
            </button>
        </div>
    );
}

export default ZoomControls;
