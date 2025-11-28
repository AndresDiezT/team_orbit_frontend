import { User } from "./user.model";

export interface Board {
  id: number;
  name: string;
  description?: string;
  owner_id: number;
  created_at?: string;
  updated_at?: string;

  collaborators?: User[];
  tables?: any[];
  tasks_count?: number;
}