import type { OrderRequest, OrderStatus } from '../../types/cleanflow';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface OrderRow {
  id: string;
  client_name: string;
  phone: string;
  contact_method: OrderRequest['contactMethod'];
  service_title: string;
  details_summary: string;
  requested_date: string;
  requested_time: string;
  estimated_price: number;
  status: OrderStatus;
  comment: string | null;
  created_at: string;
}

function fromRow(row: OrderRow): OrderRequest {
  return {
    id: row.id,
    clientName: row.client_name,
    phone: row.phone,
    contactMethod: row.contact_method,
    serviceTitle: row.service_title,
    detailsSummary: row.details_summary,
    date: row.requested_date,
    time: row.requested_time,
    estimatedPrice: Number(row.estimated_price),
    status: row.status,
    comment: row.comment ?? undefined,
    createdAt: row.created_at,
  };
}

export async function fetchOrders(): Promise<OrderRequest[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as OrderRow[]).map(fromRow);
}

export async function createOrder(order: OrderRequest): Promise<OrderRequest> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase не настроен. Заявка не была отправлена.');
  }
  const { data, error } = await supabase.functions.invoke('create-order', {
    body: {
      clientName: order.clientName,
      phone: order.phone,
      contactMethod: order.contactMethod,
      serviceTitle: order.serviceTitle,
      detailsSummary: order.detailsSummary,
      date: order.date,
      time: order.time,
      pricingInput: order.pricingInput,
      comment: order.comment ?? null,
    },
  });
  if (error) throw error;
  return fromRow(data.order as OrderRow);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (!supabase) throw new Error('Supabase не настроен');
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteOrder(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase не настроен');
  const { error } = await supabase.from('orders').delete().eq('id', id);
  if (error) throw error;
}
