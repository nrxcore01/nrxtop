export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      bank_accounts: {
        Row: {
          id: number
          user_id: string
          account_number: string
          account_holder_name: string
          bank_name: string
          branch_name: string
          ifsc_code: string
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          id?: number
          user_id: string
          account_number: string
          account_holder_name: string
          bank_name: string
          branch_name: string
          ifsc_code: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: number
          user_id?: string
          account_number?: string
          account_holder_name?: string
          bank_name?: string
          branch_name?: string
          ifsc_code?: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      crypto_exchanges: {
        Row: {
          id: number
          user_id: string
          crypto_type: string
          amount_usdt: number
          amount_crypto: number
          exchange_rate: number
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          crypto_type: string
          amount_usdt: number
          amount_crypto: number
          exchange_rate: number
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          crypto_type?: string
          amount_usdt?: number
          amount_crypto?: number
          exchange_rate?: number
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crypto_exchanges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      deposits: {
        Row: {
          id: number
          user_id: string
          amount_usdt: number
          amount_inr: number
          usdt_rate: number
          status: string
          created_at: string
          updated_at: string
          transaction_hash?: string
          fund_type?: string
          fund_rate?: number
        }
        Insert: {
          id?: number
          user_id: string
          amount_usdt: number
          amount_inr: number
          usdt_rate: number
          status?: string
          created_at?: string
          updated_at?: string
          transaction_hash?: string
          fund_type?: string
          fund_rate?: number
        }
        Update: {
          id?: number
          user_id?: string
          amount_usdt?: number
          amount_inr?: number
          usdt_rate?: number
          status?: string
          created_at?: string
          updated_at?: string
          transaction_hash?: string
          fund_type?: string
          fund_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "deposits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      fund_rates: {
        Row: {
          id: number
          fund_type: string
          rate: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          fund_type: string
          rate: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          fund_type?: string
          rate?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      minimum_recharge: {
        Row: {
          id: number
          user_id: string | null
          minimum_amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id?: string | null
          minimum_amount: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string | null
          minimum_amount?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minimum_recharge_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      minimum_withdrawal: {
        Row: {
          id: number
          user_id: string | null
          minimum_amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id?: string | null
          minimum_amount: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string | null
          minimum_amount?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minimum_withdrawal_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      spin_wheel_configs: {
        Row: {
          id: number
          user_id: string | null
          min_recharge: number
          max_recharge: number
          spin_cost: number
          prizes: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id?: string | null
          min_recharge: number
          max_recharge: number
          spin_cost: number
          prizes: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string | null
          min_recharge?: number
          max_recharge?: number
          spin_cost?: number
          prizes?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "spin_wheel_configs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      teams: {
        Row: {
          id: number
          user_id: string
          referrer_id: string | null
          level: number
          commission_percentage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          referrer_id?: string | null
          level?: number
          commission_percentage?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          referrer_id?: string | null
          level?: number
          commission_percentage?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      transaction_addresses: {
        Row: {
          id: number
          user_id: string
          address: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          address: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          address?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      telegram_accounts: {
        Row: {
          id: string
          user_id: string
          telegram_user_id: number
          telegram_username: string | null
          telegram_chat_id: number
          is_linked: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          telegram_user_id: number
          telegram_username?: string | null
          telegram_chat_id: number
          is_linked?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          telegram_user_id?: number
          telegram_username?: string | null
          telegram_chat_id?: number
          is_linked?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_upis: {
        Row: {
          id: number
          user_id: string
          upi_id: string
          name: string
          mobile_number: string
          created_at: string
          updated_at: string
          is_active: boolean
          tool_name?: string
        }
        Insert: {
          id?: number
          user_id: string
          upi_id: string
          name: string
          mobile_number: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          tool_name?: string
        }
        Update: {
          id?: number
          user_id?: string
          upi_id?: string
          name?: string
          mobile_number?: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
          tool_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_upis_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
          is_admin: boolean
          usdt_balance: number
          inr_balance: number
          total_recharge: number
          total_withdrawal: number
          referral_code?: string
          referrer_id?: string
          security_pin?: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          is_admin?: boolean
          usdt_balance?: number
          inr_balance?: number
          total_recharge?: number
          total_withdrawal?: number
          referral_code?: string
          referrer_id?: string
          security_pin?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          is_admin?: boolean
          usdt_balance?: number
          inr_balance?: number
          total_recharge?: number
          total_withdrawal?: number
          referral_code?: string
          referrer_id?: string
          security_pin?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          id: number
          user_id: string
          amount_usdt: number
          amount_inr: number
          usdt_rate: number
          fund_type: string
          fund_rate: number | null
          bank_account_id: number | null
          upi_account_id: number | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          amount_usdt: number
          amount_inr: number
          usdt_rate: number
          fund_type?: string
          fund_rate?: number | null
          bank_account_id?: number | null
          upi_account_id?: number | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          amount_usdt?: number
          amount_inr?: number
          usdt_rate?: number
          fund_type?: string
          fund_rate?: number | null
          bank_account_id?: number | null
          upi_account_id?: number | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawals_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawals_upi_account_id_fkey"
            columns: ["upi_account_id"]
            isOneToOne: false
            referencedRelation: "user_upis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}