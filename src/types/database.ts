export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; role: 'admin' | 'customer'; created_at: string };
        Insert: { id: string; role?: 'admin' | 'customer'; created_at?: string };
        Update: { role?: 'admin' | 'customer' };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          client_name: string;
          phone: string;
          contact_method: 'telegram' | 'whatsapp' | 'phone';
          service_title: string;
          details_summary: string;
          requested_date: string;
          requested_time: string;
          estimated_price: number;
          status: 'Новая' | 'В работе' | 'Подтверждена' | 'Выполнена' | 'Отменена';
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_name: string;
          phone: string;
          contact_method: 'telegram' | 'whatsapp' | 'phone';
          service_title: string;
          details_summary: string;
          requested_date: string;
          requested_time: string;
          estimated_price: number;
          status?: 'Новая' | 'В работе' | 'Подтверждена' | 'Выполнена' | 'Отменена';
          comment?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['orders']['Insert']>;
        Relationships: [];
      };
      services: {
        Row: { id: string; title: string; short_title: string; description: string; base_price: number; price_per_sqm: number; price_label: string; image_label: string; is_active: boolean; updated_at: string };
        Insert: { id: string; title: string; short_title: string; description?: string; base_price?: number; price_per_sqm?: number; price_label?: string; image_label?: string; is_active?: boolean; updated_at?: string };
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
        Relationships: [];
      };
      extras: {
        Row: { id: string; label: string; price: number; price_suffix: string | null; is_active: boolean; updated_at: string };
        Insert: { id: string; label: string; price?: number; price_suffix?: string | null; is_active?: boolean; updated_at?: string };
        Update: Partial<Database['public']['Tables']['extras']['Insert']>;
        Relationships: [];
      };
      site_settings: {
        Row: { id: number; company_name: string; phone: string; work_hours: string; hero_title: string; hero_subtitle: string; updated_at: string };
        Insert: { id?: number; company_name?: string; phone?: string; work_hours?: string; hero_title?: string; hero_subtitle?: string; updated_at?: string };
        Update: Partial<Database['public']['Tables']['site_settings']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
