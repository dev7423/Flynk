import {
    MousePointer2,
    StickyNote,
    Hand,
} from "lucide-react";

export type ToolType = "select" | "sticky" | "hand";

interface FloatingToolbarProps {
    activeTool: ToolType;
    onToolChange: (tool: ToolType) => void;
}

const FloatingToolbar = ({
    activeTool,
    onToolChange,
}: FloatingToolbarProps) => {
    const tools = [
        {
            id: "select" as ToolType,
            icon: MousePointer2,
            label: "Select",
        },
        {
            id: "sticky" as ToolType,
            icon: StickyNote,
            label: "Sticky Note",
        },
        {
            id: "hand" as ToolType,
            icon: Hand,
            label: "Move Canvas",
        },
    ];

    return (
        <aside className="absolute left-5 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-1.5 p-2 bg-white border border-gray-200 rounded-xl shadow-lg">
            {tools.map((tool) => {
                const Icon = tool.icon;
                const isActive = activeTool === tool.id;

                return (
                    <button
                        key={tool.id}
                        onClick={() => onToolChange(tool.id)}
                        title={tool.label}
                        aria-label={tool.label}
                        aria-pressed={isActive}
                        className={`w-11 h-11 flex items-center justify-center rounded-lg transition-colors ${isActive
                                ? "bg-indigo-50 text-indigo-600"
                                : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                            }`}
                    >
                        <Icon size={21} strokeWidth={1.8} />
                    </button>
                );
            })}
        </aside>
    );
};

export default FloatingToolbar;
