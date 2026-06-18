-- ========================================================-- 修复 message_info 表结构 - 将 user_id 改为 wechat-- ========================================================

USE `yicheng_stainless_steel`;

-- 1. 检查 message_info 表是否存在 user_id 字段
SET @exist_user_id := (SELECT COUNT(*) FROM information_schema.columns 
                       WHERE table_name = 'message_info' AND column_name = 'user_id');

-- 2. 如果存在 user_id 字段，修改为 wechat
SET @sql1 := IF(@exist_user_id > 0, 
                'ALTER TABLE message_info CHANGE user_id wechat VARCHAR(100) NULL COMMENT "微信号，用户标识"',
                'SELECT "message_info 表没有 user_id 字段，无需修改"');
PREPARE stmt1 FROM @sql1;
EXECUTE stmt1;
DEALLOCATE PREPARE stmt1;

-- 3. 如果 wechat 字段不存在，则添加
SET @exist_wechat := (SELECT COUNT(*) FROM information_schema.columns 
                      WHERE table_name = 'message_info' AND column_name = 'wechat');

SET @sql2 := IF(@exist_wechat = 0, 
                'ALTER TABLE message_info ADD COLUMN wechat VARCHAR(100) NULL COMMENT "微信号，用户标识" AFTER id',
                'SELECT "wechat 字段已存在"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 4. 查看修改后的表结构
DESCRIBE message_info;

-- 5. 查看现有数据
SELECT * FROM message_info LIMIT 5;
