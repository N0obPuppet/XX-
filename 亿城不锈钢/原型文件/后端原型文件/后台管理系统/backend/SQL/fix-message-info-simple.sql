-- 修复 message_info 表结构
USE `yicheng_stainless_steel`;

-- 检查并修改字段
ALTER TABLE message_info CHANGE user_id wechat VARCHAR(100) NULL COMMENT '微信号，用户标识';

-- 查看表结构
DESCRIBE message_info;
