-- 为 user_browse_history 和 user_collection 表添加 wechat 字段
USE `yicheng_stainless_steel`;

-- 为 user_browse_history 表添加 wechat 字段
ALTER TABLE user_browse_history ADD COLUMN wechat VARCHAR(100) NULL COMMENT '微信号，用户标识' AFTER id;

-- 为 user_collection 表添加 wechat 字段
ALTER TABLE user_collection ADD COLUMN wechat VARCHAR(100) NULL COMMENT '微信号，用户标识' AFTER id;

-- 查看修改后的表结构
SELECT 'user_browse_history' as table_name;
DESCRIBE user_browse_history;
SELECT 'user_collection' as table_name;
DESCRIBE user_collection;
