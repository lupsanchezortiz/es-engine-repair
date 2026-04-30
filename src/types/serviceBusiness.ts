export type JobStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface Customer {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  user_id: string;
  full_name: string;
  role: string | null;
  hourly_rate: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  user_id: string;
  customer_id: string;
  title: string;
  description: string | null;
  status: JobStatus;
  start_date: string | null;
  completed_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobMaterial {
  id: string;
  user_id: string;
  job_id: string;
  name: string;
  quantity: number;
  unit_cost: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
}

export interface JobLabor {
  id: string;
  user_id: string;
  job_id: string;
  team_member_id: string;
  description: string | null;
  hours: number;
  hourly_rate: number;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  invoice_number: string;
  customer_id: string;
  job_id: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string | null;
  subtotal: number;
  tax_rate: number;
  tax_total: number;
  discount_total: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceMaterialLine {
  id: string;
  user_id: string;
  invoice_id: string;
  sort_order: number;
  name: string;
  quantity: number;
  unit_cost: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
}

export interface InvoiceLaborLine {
  id: string;
  user_id: string;
  invoice_id: string;
  sort_order: number;
  team_member_name: string;
  description: string | null;
  hours: number;
  hourly_rate: number;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  invoice_id: string;
  amount: number;
  payment_date: string;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobWithCustomer extends Job {
  customers: Pick<Customer, "id" | "full_name"> | null;
}

export interface JobLaborWithMember extends JobLabor {
  team_members: Pick<TeamMember, "id" | "full_name"> | null;
}

export interface InvoiceWithRelations extends Invoice {
  customers: Customer | null;
  jobs: Pick<Job, "id" | "title" | "description"> | null;
  invoice_material_lines: InvoiceMaterialLine[];
  invoice_labor_lines: InvoiceLaborLine[];
  payments: Payment[];
}

export interface ExpenseCategory {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  expense_category_id: string | null;
  expense_date: string;
  vendor: string | null;
  description: string;
  amount: number;
  payment_method: string | null;
  receipt_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExpenseWithCategory extends Expense {
  expense_categories: Pick<ExpenseCategory, "id" | "name"> | null;
}
