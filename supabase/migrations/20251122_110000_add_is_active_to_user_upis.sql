-- Add is_active column to user_upis table
ALTER TABLE user_upis ADD COLUMN is_active BOOLEAN DEFAULT true;