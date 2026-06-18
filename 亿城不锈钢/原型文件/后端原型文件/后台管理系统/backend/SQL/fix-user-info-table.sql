-- ========================================================-- 修复 user_info 表结构 - 将 user_id 改为 wechat-- ========================================================

USE `yicheng_stainless_steel`;

-- 1. 检查 user_info 表是否存在 user_id 字段
SET @exist_user_id := (SELECT COUNT(*) FROM information_schema.columns 
                       WHERE table_name = 'user_info' AND column_name = 'user_id');

-- 2. 如果存在 user_id 字段，需要修改表结构
SET @sql1 := IF(@exist_user_id > 0, 
                'ALTER TABLE user_info CHANGE user_id wechat VARCHAR(100) NULL COMMENT "微信号，用户标识"',
                'SELECT "user_info 表没有 user_id 字段，无需修改"');
PREPARE stmt1 FROM @sql1;
EXECUTE stmt1;
DEALLOCATE PREPARE stmt1;

-- 3. 如果 wechat 字段不存在，则添加
SET @exist_wechat := (SELECT COUNT(*) FROM information_schema.columns 
                      WHERE table_name = 'user_info' AND column_name = 'wechat');

SET @sql2 := IF(@exist_wechat = 0, 
                'ALTER TABLE user_info ADD COLUMN wechat VARCHAR(100) NULL COMMENT "微信号，用户标识" AFTER id',
                'SELECT "wechat 字段已存在"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 4. 为现有数据生成 wechat 值（基于 name 字段）
UPDATE user_info SET wechat = CONCAT('user_', id) WHERE wechat IS NULL OR wechat = '';

-- 5. 查看修改后的表结构
DESCRIBE user_info;

-- 6. 查看修改后的数据
SELECT id, wechat, username, name, phone, status FROM user_info;
