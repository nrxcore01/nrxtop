-- Update RLS policies for user_upis to allow admins to manage all UPIs

-- Drop existing SELECT policy
DROP POLICY "Allow users to view their own UPIs" ON user_upis;

-- Create new SELECT policy allowing admins to view all
CREATE POLICY "Allow users to view their own UPIs or admins to view all" ON user_upis
FOR SELECT USING (
  auth.uid() = user_id
  OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);

-- Drop existing UPDATE policy
DROP POLICY "Allow users to update their own UPIs" ON user_upis;

-- Create new UPDATE policy allowing admins to update all
CREATE POLICY "Allow users to update their own UPIs or admins to update all" ON user_upis
FOR UPDATE USING (
  auth.uid() = user_id
  OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = true)
);