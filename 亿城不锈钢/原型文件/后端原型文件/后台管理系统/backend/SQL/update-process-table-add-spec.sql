-- ========================================================-- 更新加工单表结构，添加 specification 字段-- ========================================================

USE `yicheng_stainless_steel`;

-- 添加 specification 字段（规格）
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'processing_order' AND column_name = 'specification');
SET @sql := IF(@exist = 0, 
               'ALTER TABLE processing_order ADD COLUMN specification VARCHAR(200) DEFAULT "" AFTER material',
               'SELECT "specification 字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 查看表结构
DESCRIBE processing_order;
