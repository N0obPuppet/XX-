-- 删除 processing_order 表的 user_id 字段
USE `yicheng_stainless_steel`;

-- 删除 user_id 字段
ALTER TABLE processing_order DROP COLUMN user_id;

-- 查看表结构
DESCRIBE processing_order;
