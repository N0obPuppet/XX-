-- 删除 user_id 字段（因为 wechat 字段已存在）
USE `yicheng_stainless_steel`;

-- 删除 user_id 字段
ALTER TABLE user_browse_history DROP COLUMN user_id;
ALTER TABLE user_collection DROP COLUMN user_id;
ALTER TABLE user_favorites DROP COLUMN user_id;
ALTER TABLE user_history DROP COLUMN user_id;

-- 验证
SELECT table_name FROM information_schema.columns 
WHERE table_schema = 'yicheng_stainless_steel' AND column_name = 'user_id';
