# ResolveEase - Smart Helpdesk Management

A modern, visually distinct helpdesk application built with React, TypeScript, and Supabase. This app provides a complete solution for managing customer support tickets with real-time updates and intelligent agent assignment.

## ✨ Features

### 🔐 Authentication & User Management
- **User Registration & Login**: Secure authentication with email/password
- **Role-based Access**: Support for both clients and support agents
- **Session Management**: Persistent login sessions with automatic token refresh

### 🎫 Ticket Management
- **Create Tickets**: Clients can submit support requests with detailed descriptions
- **Ticket Categories**: Organized by type (Technical, Billing, Feature Request, Bug Report)
- **Status Tracking**: Real-time status updates (Open, In Progress, Closed)
- **Priority System**: Built-in priority management for urgent issues

### 👥 Agent Assignment
- **Smart Allocation**: Automatic assignment of tickets to available agents
- **Manual Assignment**: Admins can manually assign tickets to specific agents
- **Agent Management**: View and manage support team members

### 📊 Dashboard & Analytics
- **Real-time Statistics**: Live updates of ticket counts and statuses
- **Search & Filtering**: Advanced search across tickets and descriptions
- **Responsive Design**: Mobile-friendly interface with modern UI components

### 🔄 Real-time Updates
- **Live Notifications**: Instant updates when ticket status changes
- **Real-time Chat**: Built-in messaging system for ticket communication
- **WebSocket Integration**: Supabase real-time subscriptions for live data

## 🎨 Unique Visual Design

Unlike traditional helpdesk applications, ResolveEase features:
- **Gradient Design**: Beautiful blue-to-indigo gradients throughout the interface
- **Glass Morphism**: Modern backdrop blur effects and transparency
- **Custom Icons**: Lucide React icons with custom styling
- **Responsive Layout**: Adaptive design that works on all devices
- **Smooth Animations**: Subtle hover effects and transitions

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **UI Components**: Shadcn/ui with custom styling
- **Styling**: Tailwind CSS with custom design system
- **Backend**: Supabase (PostgreSQL + Real-time + Auth)
- **Build Tool**: Vite
- **State Management**: React Context + Hooks
- **Routing**: React Router v6

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd resolve-ease
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:8080`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Shadcn/ui components
│   └── auth/           # Authentication components
├── contexts/            # React contexts (Auth, etc.)
├── hooks/               # Custom React hooks
├── integrations/        # External service integrations
│   └── supabase/       # Supabase client and types
├── pages/               # Main application pages
└── lib/                 # Utility functions
```

## 🗄️ Database Schema

### Tables
- **profiles**: User information and roles
- **tickets**: Support ticket details and status
- **messages**: Ticket communication history

### Key Relationships
- Tickets are linked to clients (profiles)
- Tickets can be assigned to agents (profiles)
- Messages are linked to tickets and senders

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Enable Authentication with email/password
3. Set up Row Level Security (RLS) policies
4. Configure real-time subscriptions

### Environment Variables
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Public anonymous key for client-side access

## 📱 Usage

### For Clients
1. **Sign up** with your email and password
2. **Create tickets** describing your issue
3. **Track progress** through the dashboard
4. **Communicate** with support agents via messages

### For Agents
1. **Sign in** with your agent credentials
2. **View assigned tickets** in the dashboard
3. **Update ticket status** as you work
4. **Respond to clients** through the messaging system

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel/Netlify
1. Connect your repository
2. Set environment variables
3. Deploy automatically on push

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**ResolveEase** - Making customer support management effortless and beautiful! 🎉
