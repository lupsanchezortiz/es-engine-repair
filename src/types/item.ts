export interface Item {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: string | null;
  category: string | null;
  priority: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ItemFormValues {
  title: string;
  description: string;
  status: string;
  category: string;
  priority: string;
  due_date: string;
}
