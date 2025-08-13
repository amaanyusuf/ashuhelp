# Supabase Database Setup

## Quick Fix for Foreign Key Error

The error you're seeing is because the database tables don't exist. Here's how to fix it:

### Option 1: Use Supabase Dashboard (Recommended)

1. Go to your Supabase project: https://supabase.com/dashboard/project/jyvlsvwwmxyzctjtbjcz
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `setup-db.sql` file
4. Click **Run** to execute the SQL

### Option 2: Use Supabase CLI

If you have Supabase CLI installed:
```bash
supabase db push
```

### What the SQL does:

1. **Creates tables**: `profiles`, `tickets`, `messages`
2. **Sets up foreign keys**: Proper relationships between tables
3. **Enables RLS**: Row Level Security for data protection
4. **Creates policies**: Access control rules
5. **Sets up triggers**: Automatically creates user profiles on signup

### After running the SQL:

1. Restart your development server: `npm run dev`
2. Try creating a ticket again
3. Everything should work now!

### Test the setup:

1. Sign up with a new account
2. Create a ticket
3. View tickets in the dashboard
4. Assign agents (if you have agent accounts)

The foreign key error should be resolved once the database schema is properly set up!
