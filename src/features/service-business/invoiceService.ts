import { supabase } from "../../lib/supabaseClient";
import type {
  Customer,
  Invoice,
  InvoiceLaborLine,
  InvoiceMaterialLine,
  InvoiceStatus,
  InvoiceWithRelations,
  Job,
  Payment,
} from "../../types/serviceBusiness";
import { getCurrentUserId } from "./currentUser";
import { getJobById } from "./jobService";
import { getLaborForJob } from "./jobLaborService";
import { getMaterialsForJob } from "./jobMaterialService";
import { num } from "./numbers";

export function generateInvoiceNumber(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `INV-${y}${m}${day}-${suffix}`;
}

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function parseInvoiceRow(row: Record<string, unknown>): Invoice {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as Invoice),
    subtotal: num(r.subtotal),
    tax_rate: num(r.tax_rate),
    tax_total: num(r.tax_total),
    discount_total: num(r.discount_total),
    total: num(r.total),
  };
}

function parseMaterialLine(row: Record<string, unknown>): InvoiceMaterialLine {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as InvoiceMaterialLine),
    quantity: num(r.quantity, 1),
    unit_cost: num(r.unit_cost),
    unit_price: num(r.unit_price),
  };
}

function parseLaborLine(row: Record<string, unknown>): InvoiceLaborLine {
  const r = row as Record<string, unknown>;
  return {
    ...(r as unknown as InvoiceLaborLine),
    hours: num(r.hours),
    hourly_rate: num(r.hourly_rate),
  };
}

function parsePaymentRow(row: Record<string, unknown>): Payment {
  const r = row as Record<string, unknown>;
  return { ...(r as unknown as Payment), amount: num(r.amount) };
}

export async function getInvoicesList(): Promise<(Invoice & { customers: Pick<Customer, "full_name"> | null })[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select("*, customers ( full_name )")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      ...parseInvoiceRow(row),
      customers: (row.customers ?? null) as Pick<Customer, "full_name"> | null,
    };
  });
}

export async function getRecentInvoices(limit = 5): Promise<(Invoice & { customers: Pick<Customer, "full_name"> | null })[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select("*, customers ( full_name )")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      ...parseInvoiceRow(row),
      customers: (row.customers ?? null) as Pick<Customer, "full_name"> | null,
    };
  });
}

export async function getInvoiceById(invoiceId: string): Promise<InvoiceWithRelations> {
  const { data, error } = await supabase
    .from("invoices")
    .select(
      `
      *,
      customers (*),
      jobs ( id, title, description ),
      invoice_material_lines (*),
      invoice_labor_lines (*),
      payments (*)
    `,
    )
    .eq("id", invoiceId)
    .single();
  if (error) throw new Error(error.message);
  const row = data as Record<string, unknown>;
  const materialLines = Array.isArray(row.invoice_material_lines)
    ? (row.invoice_material_lines as Record<string, unknown>[]).map(parseMaterialLine)
    : [];
  const laborLines = Array.isArray(row.invoice_labor_lines)
    ? (row.invoice_labor_lines as Record<string, unknown>[]).map(parseLaborLine)
    : [];
  const payments = Array.isArray(row.payments) ? (row.payments as Record<string, unknown>[]).map(parsePaymentRow) : [];
  materialLines.sort((a, b) => a.sort_order - b.sort_order);
  laborLines.sort((a, b) => a.sort_order - b.sort_order);

  return {
    ...parseInvoiceRow(row),
    customers: (row.customers ?? null) as Customer | null,
    jobs: (row.jobs ?? null) as Pick<Job, "id" | "title" | "description"> | null,
    invoice_material_lines: materialLines,
    invoice_labor_lines: laborLines,
    payments,
  };
}

export async function updateInvoiceStatus(invoiceId: string, status: InvoiceStatus) {
  const { data, error } = await supabase.from("invoices").update({ status }).eq("id", invoiceId).select("*").single();
  if (error) throw new Error(error.message);
  return parseInvoiceRow(data as Record<string, unknown>);
}

export async function updateInvoiceHeader(
  invoiceId: string,
  payload: {
    status: InvoiceStatus;
    issue_date: string;
    due_date: string | null;
    notes: string | null;
  },
) {
  const { data, error } = await supabase.from("invoices").update(payload).eq("id", invoiceId).select("*").single();
  if (error) throw new Error(error.message);
  return parseInvoiceRow(data as Record<string, unknown>);
}

export async function deleteInvoice(invoiceId: string) {
  const { error } = await supabase.from("invoices").delete().eq("id", invoiceId);
  if (error) throw new Error(error.message);
}

/**
 * Builds subtotal from job materials and labor, snapshots lines onto a new invoice.
 * Creating an invoice does not change job status (documented behavior).
 */
export async function createInvoiceFromJob(
  jobId: string,
  options: {
    tax_rate: number;
    discount_total: number;
    issue_date: string;
    due_date: string | null;
    notes: string | null;
    status: InvoiceStatus;
    invoice_number?: string;
  },
): Promise<InvoiceWithRelations> {
  const userId = await getCurrentUserId();
  const job = await getJobById(jobId);
  const materials = await getMaterialsForJob(jobId);
  const laborRows = await getLaborForJob(jobId);

  let materialSellTotal = 0;
  for (const m of materials) {
    materialSellTotal += m.quantity * m.unit_price;
  }
  let laborSellTotal = 0;
  for (const l of laborRows) {
    laborSellTotal += l.hours * l.hourly_rate;
  }

  const subtotal = roundMoney(materialSellTotal + laborSellTotal);
  const tax_total = roundMoney(subtotal * options.tax_rate);
  const total = roundMoney(subtotal + tax_total - options.discount_total);

  const invoice_number = options.invoice_number?.trim() || generateInvoiceNumber();

  const { data: invRow, error: invError } = await supabase
    .from("invoices")
    .insert({
      user_id: userId,
      invoice_number,
      customer_id: job.customer_id,
      job_id: job.id,
      status: options.status,
      issue_date: options.issue_date,
      due_date: options.due_date,
      subtotal,
      tax_rate: options.tax_rate,
      tax_total,
      discount_total: options.discount_total,
      total,
      notes: options.notes,
    })
    .select("*")
    .single();

  if (invError) throw new Error(invError.message);
  const invoice = parseInvoiceRow(invRow as Record<string, unknown>);

  const matInserts = materials.map((m, i) => ({
    user_id: userId,
    invoice_id: invoice.id,
    sort_order: i,
    name: m.name,
    quantity: m.quantity,
    unit_cost: m.unit_cost,
    unit_price: m.unit_price,
  }));

  const labInserts = laborRows.map((l, i) => ({
    user_id: userId,
    invoice_id: invoice.id,
    sort_order: i,
    team_member_name: l.team_members?.full_name ?? "Team member",
    description: l.description,
    hours: l.hours,
    hourly_rate: l.hourly_rate,
  }));

  if (matInserts.length > 0) {
    const { error: matErr } = await supabase.from("invoice_material_lines").insert(matInserts);
    if (matErr) throw new Error(matErr.message);
  }
  if (labInserts.length > 0) {
    const { error: labErr } = await supabase.from("invoice_labor_lines").insert(labInserts);
    if (labErr) throw new Error(labErr.message);
  }

  return getInvoiceById(invoice.id);
}

export async function countUnpaidInvoices(): Promise<number> {
  const { count, error } = await supabase
    .from("invoices")
    .select("*", { count: "exact", head: true })
    .in("status", ["draft", "sent", "overdue"]);
  if (error) throw new Error(error.message);
  return count ?? 0;
}
