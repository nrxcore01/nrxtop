-- Add is_online column to user_upis table
ALTER TABLE user_upis ADD COLUMN is_online BOOLEAN DEFAULT true;