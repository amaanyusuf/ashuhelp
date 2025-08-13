-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('client', 'agent', 'admin', 'ai_agent');
CREATE TYPE ticket_status AS ENUM ('open', 'assigned', 'in_progress', 'resolved', 'closed', 'escalated');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent', 'critical');
CREATE TYPE ticket_category AS ENUM ('technical', 'billing', 'feature_request', 'bug_report', 'general', 'account', 'security');
CREATE TYPE message_type AS ENUM ('text', 'image', 'file', 'system', 'ai_response');
CREATE TYPE chat_status AS ENUM ('waiting', 'active', 'ended', 'transferred');

-- Drop existing tables if they exist
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS ticket_attachments CASCADE;
DROP TABLE IF EXISTS ticket_history CASCADE;
DROP TABLE IF EXISTS tickets CASCADE;
DROP TABLE IF EXISTS agent_schedules CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create departments table
CREATE TABLE departments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    color TEXT DEFAULT '#3B82F6',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create profiles table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role DEFAULT 'client',
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    phone TEXT,
    timezone TEXT DEFAULT 'UTC',
    is_available BOOLEAN DEFAULT true,
    max_tickets INTEGER DEFAULT 5,
    current_tickets INTEGER DEFAULT 0,
    response_time_avg INTEGER DEFAULT 0,
    satisfaction_score DECIMAL(3,2) DEFAULT 0.00,
    last_active TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create agent_schedules table
CREATE TABLE agent_schedules (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    agent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tickets table
CREATE TABLE tickets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ticket_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category ticket_category NOT NULL,
    priority ticket_priority DEFAULT 'medium',
    status ticket_status DEFAULT 'open',
    client_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    agent_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    due_date TIMESTAMP WITH TIME ZONE,
    estimated_resolution_time INTEGER, -- in minutes
    actual_resolution_time INTEGER, -- in minutes
    satisfaction_rating INTEGER CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5),
    satisfaction_feedback TEXT,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ticket_history table
CREATE TABLE ticket_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE NOT NULL,
    action TEXT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ticket_attachments table
CREATE TABLE ticket_attachments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE NOT NULL,
    message_id UUID, -- Will reference messages table
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create chat_sessions table
CREATE TABLE chat_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id TEXT UNIQUE NOT NULL,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    client_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    agent_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    status chat_status DEFAULT 'waiting',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    transferred_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
    transferred_at TIMESTAMP WITH TIME ZONE,
    wait_time INTEGER, -- in seconds
    session_duration INTEGER, -- in seconds
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    chat_session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    message_type message_type DEFAULT 'text',
    is_internal BOOLEAN DEFAULT false,
    is_ai_generated BOOLEAN DEFAULT false,
    ai_model TEXT,
    ai_confidence DECIMAL(3,2),
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_available ON profiles(is_available) WHERE is_available = true;
CREATE INDEX idx_profiles_department ON profiles(department_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_client_id ON tickets(client_id);
CREATE INDEX idx_tickets_agent_id ON tickets(agent_id);
CREATE INDEX idx_tickets_department_id ON tickets(department_id);
CREATE INDEX idx_tickets_created_at ON tickets(created_at);
CREATE INDEX idx_tickets_ticket_number ON tickets(ticket_number);
CREATE INDEX idx_messages_ticket_id ON messages(ticket_id);
CREATE INDEX idx_messages_chat_session_id ON messages(chat_session_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_chat_sessions_status ON chat_sessions(status);
CREATE INDEX idx_chat_sessions_client_id ON chat_sessions(client_id);
CREATE INDEX idx_chat_sessions_agent_id ON chat_sessions(agent_id);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Agents can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can create tickets" ON tickets;
DROP POLICY IF EXISTS "Users can update own tickets" ON tickets;
DROP POLICY IF EXISTS "Agents can view all tickets" ON tickets;
DROP POLICY IF EXISTS "Agents can update assigned tickets" ON tickets;
DROP POLICY IF EXISTS "Users can view ticket messages" ON messages;
DROP POLICY IF EXISTS "Users can create messages" ON messages;
DROP POLICY IF EXISTS "Agents can view all messages" ON messages;

-- Departments policies
CREATE POLICY "Everyone can view active departments" ON departments
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage departments" ON departments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Agents can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- Agent schedules policies
CREATE POLICY "Agents can manage own schedule" ON agent_schedules
    FOR ALL USING (agent_id = auth.uid());

CREATE POLICY "Admins can view all schedules" ON agent_schedules
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Tickets policies
CREATE POLICY "Users can view own tickets" ON tickets
    FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Users can create tickets" ON tickets
    FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Users can update own tickets" ON tickets
    FOR UPDATE USING (auth.uid() = client_id);

CREATE POLICY "Agents can view all tickets" ON tickets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

CREATE POLICY "Agents can update assigned tickets" ON tickets
    FOR UPDATE USING (
        auth.uid() = agent_id OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Ticket history policies
CREATE POLICY "Users can view own ticket history" ON ticket_history
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM tickets 
            WHERE id = ticket_id AND client_id = auth.uid()
        )
    );

CREATE POLICY "Agents can view all ticket history" ON ticket_history
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- Chat sessions policies
CREATE POLICY "Users can view own chat sessions" ON chat_sessions
    FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Users can create chat sessions" ON chat_sessions
    FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Agents can view assigned chat sessions" ON chat_sessions
    FOR SELECT USING (
        auth.uid() = agent_id OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Messages policies
CREATE POLICY "Users can view ticket messages" ON messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM tickets 
            WHERE id = ticket_id AND client_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

CREATE POLICY "Users can create messages" ON messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM tickets 
            WHERE id = ticket_id AND client_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- Function to generate ticket numbers
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
DECLARE
    ticket_num TEXT;
    counter INTEGER;
BEGIN
    -- Get current date in YYYYMMDD format
    ticket_num := TO_CHAR(CURRENT_DATE, 'YYYYMMDD');
    
    -- Get count of tickets created today
    SELECT COALESCE(COUNT(*), 0) + 1 INTO counter
    FROM tickets
    WHERE DATE(created_at) = CURRENT_DATE;
    
    -- Format: YYYYMMDD-XXXX (4 digit counter)
    ticket_num := ticket_num || '-' || LPAD(counter::TEXT, 4, '0');
    
    RETURN ticket_num;
END;
$$ LANGUAGE plpgsql;

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'client')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically assign tickets to available agents
CREATE OR REPLACE FUNCTION auto_assign_ticket()
RETURNS TRIGGER AS $$
DECLARE
    available_agent_id UUID;
    dept_id UUID;
BEGIN
    -- Only auto-assign if status is 'open' and no agent is assigned
    IF NEW.status = 'open' AND NEW.agent_id IS NULL THEN
        -- Get department ID if category matches a department
        SELECT id INTO dept_id FROM departments 
        WHERE LOWER(name) = LOWER(NEW.category::TEXT) AND is_active = true;
        
        -- Find available agent with least current tickets
        SELECT p.id INTO available_agent_id
        FROM profiles p
        LEFT JOIN agent_schedules a ON p.id = a.agent_id
        WHERE p.role = 'agent' 
          AND p.is_available = true 
          AND p.current_tickets < p.max_tickets
          AND (dept_id IS NULL OR p.department_id = dept_id)
          AND (
            a.agent_id IS NULL OR 
            (a.day_of_week = EXTRACT(DOW FROM NOW()) AND 
             a.start_time <= CURRENT_TIME AND 
             a.end_time >= CURRENT_TIME AND 
             a.is_available = true)
          )
        ORDER BY p.current_tickets ASC, p.response_time_avg ASC, p.created_at ASC
        LIMIT 1;
        
        IF available_agent_id IS NOT NULL THEN
            NEW.agent_id := available_agent_id;
            NEW.status := 'assigned';
            NEW.assigned_at := NOW();
            
            -- Update agent's current ticket count
            UPDATE profiles 
            SET current_tickets = current_tickets + 1
            WHERE id = available_agent_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update ticket status and agent availability
CREATE OR REPLACE FUNCTION update_ticket_status()
RETURNS TRIGGER AS $$
DECLARE
    resolution_time INTEGER;
BEGIN
    -- If ticket is being resolved or closed, decrease agent's ticket count
    IF OLD.status != 'resolved' AND OLD.status != 'closed' 
       AND (NEW.status = 'resolved' OR NEW.status = 'closed')
       AND OLD.agent_id IS NOT NULL THEN
        UPDATE profiles 
        SET current_tickets = GREATEST(current_tickets - 1, 0)
        WHERE id = OLD.agent_id;
    END IF;
    
    -- Set resolved_at timestamp when status changes to resolved
    IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
        NEW.resolved_at := NOW();
        
        -- Calculate actual resolution time
        resolution_time := EXTRACT(EPOCH FROM (NEW.resolved_at - NEW.created_at)) / 60;
        NEW.actual_resolution_time := resolution_time::INTEGER;
    END IF;
    
    -- Log the status change
    INSERT INTO ticket_history (ticket_id, action, old_value, new_value, changed_by)
    VALUES (NEW.id, 'status_change', OLD.status, NEW.status, auth.uid());
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to create AI agent profile
CREATE OR REPLACE FUNCTION create_ai_agent()
RETURNS UUID AS $$
DECLARE
    ai_agent_id UUID;
BEGIN
    -- Create AI agent profile
    INSERT INTO profiles (id, email, full_name, role, is_available, max_tickets, current_tickets)
    VALUES (
        uuid_generate_v4(),
        'ai-agent@resolveease.com',
        'AI Assistant',
        'ai_agent',
        true,
        100,
        0
    ) RETURNING id INTO ai_agent_id;
    
    RETURN ai_agent_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Trigger for auto-assignment
DROP TRIGGER IF EXISTS auto_assign_ticket_trigger ON tickets;
CREATE TRIGGER auto_assign_ticket_trigger
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION auto_assign_ticket();

-- Trigger for status updates
DROP TRIGGER IF EXISTS update_ticket_status_trigger ON tickets;
CREATE TRIGGER update_ticket_status_trigger
    BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_ticket_status();

-- Trigger to set ticket number
DROP TRIGGER IF EXISTS set_ticket_number_trigger ON tickets;
CREATE TRIGGER set_ticket_number_trigger
    BEFORE INSERT ON tickets
    FOR EACH ROW
    WHEN (NEW.ticket_number IS NULL)
    EXECUTE FUNCTION (
        NEW.ticket_number := generate_ticket_number()
    );

-- Insert default departments
INSERT INTO departments (name, description, color) VALUES
    ('Technical Support', 'Hardware and software technical issues', '#3B82F6'),
    ('Billing Support', 'Payment, subscription, and billing questions', '#10B981'),
    ('Account Management', 'Account creation, modification, and access', '#F59E0B'),
    ('Security', 'Security concerns and account protection', '#EF4444'),
    ('Feature Requests', 'New feature suggestions and improvements', '#8B5CF6'),
    ('Bug Reports', 'Software bugs and issues', '#F97316'),
    ('General', 'General inquiries and other questions', '#6B7280')
ON CONFLICT (name) DO NOTHING;

-- Insert sample agents
INSERT INTO profiles (id, email, full_name, role, department_id, is_available, max_tickets) VALUES
    (uuid_generate_v4(), 'sarah.tech@resolveease.com', 'Sarah Johnson', 'agent', 
     (SELECT id FROM departments WHERE name = 'Technical Support'), true, 8),
    (uuid_generate_v4(), 'mike.billing@resolveease.com', 'Mike Chen', 'agent', 
     (SELECT id FROM departments WHERE name = 'Billing Support'), true, 6),
    (uuid_generate_v4(), 'emily.account@resolveease.com', 'Emily Davis', 'agent', 
     (SELECT id FROM departments WHERE name = 'Account Management'), true, 7),
    (uuid_generate_v4(), 'admin@resolveease.com', 'Admin User', 'admin', 
     (SELECT id FROM departments WHERE name = 'General'), true, 10)
ON CONFLICT (email) DO NOTHING;

-- Create AI agent
SELECT create_ai_agent();

-- Insert sample agent schedules
INSERT INTO agent_schedules (agent_id, day_of_week, start_time, end_time, is_available)
SELECT 
    p.id,
    d.day,
    '09:00:00'::TIME,
    '17:00:00'::TIME,
    true
FROM profiles p
CROSS JOIN (SELECT generate_series(0, 4) as day) d
WHERE p.role = 'agent' AND p.email != 'ai-agent@resolveease.com';
