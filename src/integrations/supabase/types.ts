export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      departments: {
        Row: {
          id: string
          name: string
          description: string | null
          color: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          color?: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          color?: string
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'client' | 'agent' | 'admin' | 'ai_agent'
          department_id: string | null
          phone: string | null
          timezone: string
          is_available: boolean
          max_tickets: number
          current_tickets: number
          response_time_avg: number
          satisfaction_score: number
          last_active: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'client' | 'agent' | 'admin' | 'ai_agent'
          department_id?: string | null
          phone?: string | null
          timezone?: string
          is_available?: boolean
          max_tickets?: number
          current_tickets?: number
          response_time_avg?: number
          satisfaction_score?: number
          last_active?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'client' | 'agent' | 'admin' | 'ai_agent'
          department_id?: string | null
          phone?: string | null
          timezone?: string
          is_available?: boolean
          max_tickets?: number
          current_tickets?: number
          response_time_avg?: number
          satisfaction_score?: number
          last_active?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          }
        ]
      }
      agent_schedules: {
        Row: {
          id: string
          agent_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_available: boolean
          created_at: string
        }
        Insert: {
          id?: string
          agent_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_available?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          agent_id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_available?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_schedules_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      tickets: {
        Row: {
          id: string
          ticket_number: string
          title: string
          description: string
          category: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general' | 'account' | 'security'
          priority: 'low' | 'medium' | 'high' | 'urgent' | 'critical'
          status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'escalated'
          client_id: string
          agent_id: string | null
          department_id: string | null
          assigned_at: string | null
          resolved_at: string | null
          due_date: string | null
          estimated_resolution_time: number | null
          actual_resolution_time: number | null
          satisfaction_rating: number | null
          satisfaction_feedback: string | null
          tags: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ticket_number?: string
          title: string
          description: string
          category: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general' | 'account' | 'security'
          priority?: 'low' | 'medium' | 'high' | 'urgent' | 'critical'
          status?: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'escalated'
          client_id: string
          agent_id?: string | null
          department_id?: string | null
          assigned_at?: string | null
          resolved_at?: string | null
          due_date?: string | null
          estimated_resolution_time?: number | null
          actual_resolution_time?: number | null
          satisfaction_rating?: number | null
          satisfaction_feedback?: string | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          ticket_number?: string
          title?: string
          description?: string
          category?: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general' | 'account' | 'security'
          priority?: 'low' | 'medium' | 'high' | 'urgent' | 'critical'
          status?: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'escalated'
          client_id?: string
          agent_id?: string | null
          department_id?: string | null
          assigned_at?: string | null
          resolved_at?: string | null
          due_date?: string | null
          estimated_resolution_time?: number | null
          actual_resolution_time?: number | null
          satisfaction_rating?: number | null
          satisfaction_feedback?: string | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          }
        ]
      }
      ticket_history: {
        Row: {
          id: string
          ticket_id: string
          action: string
          old_value: string | null
          new_value: string | null
          changed_by: string | null
          changed_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          action: string
          old_value?: string | null
          new_value?: string | null
          changed_by?: string | null
          changed_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string
          action?: string
          old_value?: string | null
          new_value?: string | null
          changed_by?: string | null
          changed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_history_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      ticket_attachments: {
        Row: {
          id: string
          ticket_id: string
          message_id: string | null
          file_name: string
          file_path: string
          file_size: number
          mime_type: string
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          message_id?: string | null
          file_name: string
          file_path: string
          file_size: number
          mime_type: string
          uploaded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string
          message_id?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          mime_type?: string
          uploaded_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_attachments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_sessions: {
        Row: {
          id: string
          session_id: string
          ticket_id: string | null
          client_id: string
          agent_id: string | null
          status: 'waiting' | 'active' | 'ended' | 'transferred'
          started_at: string
          ended_at: string | null
          transferred_to: string | null
          transferred_at: string | null
          wait_time: number | null
          session_duration: number | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          ticket_id?: string | null
          client_id: string
          agent_id?: string | null
          status?: 'waiting' | 'active' | 'ended' | 'transferred'
          started_at?: string
          ended_at?: string | null
          transferred_to?: string | null
          transferred_at?: string | null
          wait_time?: number | null
          session_duration?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          ticket_id?: string | null
          client_id?: string
          agent_id?: string | null
          status?: 'waiting' | 'active' | 'ended' | 'transferred'
          started_at?: string
          ended_at?: string | null
          transferred_to?: string | null
          transferred_at?: string | null
          wait_time?: number | null
          session_duration?: number | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_transferred_to_fkey"
            columns: ["transferred_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      messages: {
        Row: {
          id: string
          ticket_id: string | null
          chat_session_id: string | null
          sender_id: string
          content: string
          message_type: 'text' | 'image' | 'file' | 'system' | 'ai_response'
          is_internal: boolean
          is_ai_generated: boolean
          ai_model: string | null
          ai_confidence: number | null
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id?: string | null
          chat_session_id?: string | null
          sender_id: string
          content: string
          message_type?: 'text' | 'image' | 'file' | 'system' | 'ai_response'
          is_internal?: boolean
          is_ai_generated?: boolean
          ai_model?: string | null
          ai_confidence?: number | null
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string | null
          chat_session_id?: string | null
          sender_id?: string
          content?: string
          message_type?: 'text' | 'image' | 'file' | 'system' | 'ai_response'
          is_internal?: boolean
          is_ai_generated?: boolean
          ai_model?: string | null
          ai_confidence?: number | null
          read_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_chat_session_id_fkey"
            columns: ["chat_session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      user_role: 'client' | 'agent' | 'admin' | 'ai_agent'
      ticket_status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'escalated'
      ticket_priority: 'low' | 'medium' | 'high' | 'urgent' | 'critical'
      ticket_category: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general' | 'account' | 'security'
      message_type: 'text' | 'image' | 'file' | 'system' | 'ai_response'
      chat_status: 'waiting' | 'active' | 'ended' | 'transferred'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Department = Database['public']['Tables']['departments']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type AgentSchedule = Database['public']['Tables']['agent_schedules']['Row']
export type Ticket = Database['public']['Tables']['tickets']['Row']
export type TicketHistory = Database['public']['Tables']['ticket_history']['Row']
export type TicketAttachment = Database['public']['Tables']['ticket_attachments']['Row']
export type ChatSession = Database['public']['Tables']['chat_sessions']['Row']
export type Message = Database['public']['Tables']['messages']['Row']

export type TicketWithRelations = Ticket & {
  client: Profile
  agent: Profile | null
  department: Department | null
  messages: MessageWithSender[]
  attachments: TicketAttachment[]
  history: TicketHistory[]
}

export type MessageWithSender = Message & {
  sender: Profile
}

export type ChatSessionWithRelations = ChatSession & {
  client: Profile
  agent: Profile | null
  messages: MessageWithSender[]
  ticket: Ticket | null
}

export type ProfileWithDepartment = Profile & {
  department: Department | null
  schedules: AgentSchedule[]
}

// AI Agent Types
export interface AIResponse {
  content: string
  confidence: number
  model: string
  suggested_actions?: string[]
  escalation_needed?: boolean
}

export interface ChatMessage {
  id: string
  content: string
  sender: Profile
  timestamp: string
  type: 'text' | 'image' | 'file' | 'system' | 'ai_response'
  isAI?: boolean
  attachments?: File[]
}

// Dashboard Statistics
export interface DashboardStats {
  totalTickets: number
  openTickets: number
  inProgressTickets: number
  resolvedTickets: number
  urgentTickets: number
  avgResponseTime: number
  avgResolutionTime: number
  satisfactionScore: number
  activeChats: number
  availableAgents: number
}

// Ticket Filters
export interface TicketFilters {
  status?: string[]
  priority?: string[]
  category?: string[]
  department?: string[]
  assignedTo?: string[]
  dateRange?: {
    start: string
    end: string
  }
  tags?: string[]
}

// Real-time Events
export interface RealTimeEvent {
  type: 'ticket_created' | 'ticket_updated' | 'message_sent' | 'chat_started' | 'chat_ended'
  data: any
  timestamp: string
}
