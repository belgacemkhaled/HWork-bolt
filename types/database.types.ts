export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string;
          is_validated: boolean;
          is_admin: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email: string;
          is_validated?: boolean;
          is_admin?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string;
          is_validated?: boolean;
          is_admin?: boolean;
          created_at?: string;
        };
      };
      noms: {
        Row: {
          id: string;
          nom: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          nom: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          nom?: string;
          created_at?: string;
        };
      };
      hotels: {
        Row: {
          id: string;
          hotel: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          hotel: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          hotel?: string;
          created_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          nom_id: string;
          hotel_id: string;
          horaires: string;
          date: string;
          created_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          nom_id: string;
          hotel_id: string;
          horaires: string;
          date: string;
          created_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          nom_id?: string;
          hotel_id?: string;
          horaires?: string;
          date?: string;
          created_at?: string;
          created_by?: string;
        };
      };
    };
  };
}