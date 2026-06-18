-- 修复所有包含 user_id 字段的表
USE `yicheng_stainless_steel`;

-- 1. user_browse_history 表
ALTER TABLE user_browse_history CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 2. user_collection 表
ALTER TABLE user_collection CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 3. user_favorites 表
ALTER TABLE user_favorites CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 4. user_history 表
ALTER TABLE user_history CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 查看修改后的表结构
SELECT 'user_browse_history' as table_name;
DESCRIBE user_browse_history;
SELECT 'user_collection' as table_name;
DESCRIBE user_collection;
SELECT 'user_favorites' as table_name;
DESCRIBE user_favorites;
SELECT 'user_history' as table_name;
DESCRIBE user_history;
