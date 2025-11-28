import { Task } from "./task.model";

export interface BoardTable {
    id: number;
    name: string;
    order: number;
    board_id: number;
    tasks: Task[];
}