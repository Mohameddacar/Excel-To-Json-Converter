# Supabase Authentication Setup Instructions

## 1. Configure Supabase Authentication

Go to your Supabase dashboard (https://supabase.com/dashboard/project/lulidendcaemooaroqqq):

### Enable Email Authentication:
1. Navigate to **Authentication** → **Settings**
2. Under **User Signups**, make sure **Enable email signups** is turned on
3. Under **Email Auth**, ensure **Enable email confirmations** is set according to your preference
4. Add your site URL to **Site URL** (e.g., http://localhost:3000 for development)

## 2. Create the Database Table

In the Supabase dashboard, navigate to the **SQL Editor** and run the following SQL:

```sql
-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create conversion_history table with user relationship
CREATE TABLE conversion_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  json_output TEXT NOT NULL,
  row_count INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for better performance
CREATE INDEX idx_conversion_history_user_created_at ON conversion_history(user_id, created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE conversion_history ENABLE ROW LEVEL SECURITY;

-- Create policies for user-specific data access
CREATE POLICY "Users can view their own conversion history" ON conversion_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversion history" ON conversion_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversion history" ON conversion_history
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own conversion history" ON conversion_history
  FOR DELETE USING (auth.uid() = user_id);

-- Optional: Create a function to automatically set user_id
CREATE OR REPLACE FUNCTION set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Optional: Create a trigger to automatically set user_id
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT ON conversion_history
  FOR EACH ROW
  EXECUTE FUNCTION set_user_id();
```

## 3. Restart the Development Server

After setting up the authentication and database, restart your dev server:

```bash
npm run dev
```

## 4. Test the Authentication Flow

1. **Visit the app**: Go to http://localhost:3000
2. **Redirect to auth**: You should be automatically redirected to http://localhost:3000/auth
3. **Sign up**: Create a new account with your email and password
4. **Check email**: Verify your email if email confirmation is enabled
5. **Sign in**: Login with your credentials
6. **Access the app**: You should now have access to the Excel converter

## 5. Features Available

### Authentication Features:
- ✅ Email sign up and sign in
- ✅ Protected routes (middleware)
- ✅ User session management
- ✅ Automatic redirects based on auth state
- ✅ Sign out functionality

### App Features:
- ✅ User-specific conversion history
- ✅ Secure data access (Row Level Security)
- ✅ Multi-user support
- ✅ Data isolation between users

## 6. Testing Different Scenarios

### Test User Isolation:
1. Create two different user accounts
2. Convert files with each account
3. Verify that each user only sees their own conversion history

### Test Security:
1. Try to access `/api/history` without being logged in (should return 401)
2. Try to access the main page without being logged in (should redirect to auth)

## 7. Environment Variables

Make sure your `.env` file contains:
```env
NEXT_PUBLIC_SUPABASE_URL=https://lulidendcaemooaroqqq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

## 8. Production Considerations

For production deployment:
1. Update Site URL in Supabase Auth settings to your production domain
2. Configure email templates for brand consistency
3. Set up custom SMTP if needed
4. Consider implementing additional security measures like rate limiting
5. Add user profile management features

## Troubleshooting

### Common Issues:
- **Auth redirects not working**: Ensure middleware is properly configured
- **Database errors**: Verify the SQL schema was executed correctly
- **Email confirmation not working**: Check email settings in Supabase Auth
- **CORS issues**: Ensure your domain is added to allowed origins

### Debug Mode:
Add console logs to check authentication state and API responses during development.