-- Add tool_name column to user_upis table
ALTER TABLE user_upis ADD COLUMN IF NOT EXISTS tool_name VARCHAR(255);
