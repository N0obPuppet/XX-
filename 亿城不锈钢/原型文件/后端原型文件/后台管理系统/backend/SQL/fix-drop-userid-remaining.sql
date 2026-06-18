-- 删除剩余表的 user_id 字段
USE `yicheng_stainless_steel`;

-- 删除外键约束
ALTER TABLE user_favorites DROP FOREIGN KEY user_favorites_ibfk_1;
ALTER TABLE user_history DROP FOREIGN KEY user_history_ibfk_1;

-- 删除 user_id 字段
ALTER TABLE user_favorites DROP COLUMN user_id;
ALTER TABLE user_history DROP COLUMN user_id;

-- 验证
SELECT table_name FROM information_schema.columns 
WHERE table_schema = 'yicheng_stainless_steel' AND column_name = 'user_id';
