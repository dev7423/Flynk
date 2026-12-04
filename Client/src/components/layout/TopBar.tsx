
import { Undo2, Redo2, Share2, ChevronDown } from "lucide-react";

interface TopBarProps {
    boardName?: string;
    onUndo?: () => void;
    onRedo?: () => void;
    onShare?: () => void;
}

const TopBar = ({
    boardName = "Untitled Board",
    onUndo,
    onRedo,
    onShare,
}: TopBarProps) => {
    return (
        <header className="h-16 w-full bg-white border-b border-gray-200 px-6 flex items-center justify-between z-20">
            {/* Left section */}
            <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xl">
                        F
                    </div>

                    <span className="text-xl font-bold tracking-tight text-gray-900">
                        Flynk
                    </span>
                </div>

                <div className="h-6 w-px bg-gray-200" />

                <button className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-lg">
                    {boardName}
                    <ChevronDown size={15} />
                </button>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onUndo}
                    title="Undo"
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
                >
                    <Undo2 size={19} />
                </button>

                <button
                    onClick={onRedo}
                    title="Redo"
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
                >
                    <Redo2 size={19} />
                </button>

                <button
                    onClick={onShare}
                    className="ml-2 flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                    <Share2 size={16} />
                    Share
                </button>
            </div>
        </header>
    );
};

export default TopBar;
