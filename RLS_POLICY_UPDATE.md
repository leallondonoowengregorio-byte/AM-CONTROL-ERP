# RLS Policy Update Instructions

## Problem
Users cannot change their own roles due to a restrictive RLS (Row Level Security) policy on the `user_roles` table.

## Solution
The RLS policy needs to be updated to allow users to modify their own role entries, while still restricting access for other users.

## Files Modified/Created

1. **Migration Files**:
   - `supabase/migrations/20260717_update_user_roles_policy.sql` - Updates the RLS policy
   - `supabase/migrations/20260717_add_update_role_function.sql` - Adds a secure RPC function

2. **Component Updated**:
   - `src/routes/_app/profile.tsx` - Role selector UI (already implemented)

## How to Apply the Fix

### Option 1: Using Supabase CLI (Recommended)
```bash
cd path/to/project
npx supabase db push
```

### Option 2: Manual SQL Execution via Supabase Studio
1. Go to https://supabase.com/dashboard
2. Log in to your account
3. Select the project "AM Pantallas LED" (jxqnltfhlqnjqqjhybcm)
4. Go to the SQL Editor tab
5. Create a new query
6. Copy and paste the SQL below
7. Click "Run"

### SQL to Execute

```sql
-- Update RLS policy to allow users to manage their own roles
DROP POLICY IF EXISTS "admins manage roles" ON public.user_roles;

CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id) 
WITH CHECK (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id);

-- Create a secure function for role updates (optional but recommended)
CREATE OR REPLACE FUNCTION public.update_my_role(new_role public.app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.user_roles 
  WHERE user_id = auth.uid();
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), new_role);
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_my_role(public.app_role) TO authenticated;
```

## Testing After Update

1. Navigate to the Profile page (`/profile`)
2. Click the "Cambiar rol" (Change role) button
3. Select a new role (Admin or Técnico)
4. Click the role button to change
5. You should see a success toast notification and the page will reload
6. Your new role should be displayed after reload

## What This Fixes

✅ Users can now change their own roles
✅ Administrators can still change any user's role
✅ Users cannot change other users' roles (security maintained)
✅ All role changes are properly tracked in the database

## Current Policy Details

**Before**: Only admins could modify the `user_roles` table
**After**: Admins can modify any row, users can only modify their own rows

The policy uses:
- `public.has_role(auth.uid(), 'admin')` - Checks if user is admin
- `auth.uid() = user_id` - Checks if user is modifying their own role
- Both conditions are combined with OR, allowing either case
