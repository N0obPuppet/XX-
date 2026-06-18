-- 修复 inquiry_order 表结构 - 将 user_id 改为 wechat
USE `yicheng_stainless_steel`;

-- 将 user_id 字段改为 wechat
ALTER TABLE inquiry_order CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 查看表结构
DESCRIBE inquiry_order;
