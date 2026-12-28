export type NoteColor =
    | "yellow"
    | "pink"
    | "blue"
    | "green"
    | "purple";

export interface Note {
    id: string;
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    color: NoteColor;
    boardId: string;
    createdAt: string;
    updatedAt: string;
}
