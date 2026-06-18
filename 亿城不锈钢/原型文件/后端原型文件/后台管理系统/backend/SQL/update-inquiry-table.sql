-- ========================================================-- 更新询价单表结构，添加 product_name 和 company_name 字段-- ========================================================

USE `yicheng_stainless_steel`;

-- 添加 product_name 字段（如果不存在）
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'inquiry_order' AND column_name = 'product_name');
SET @sql := IF(@exist = 0, 
               'ALTER TABLE inquiry_order ADD COLUMN product_name VARCHAR(200) DEFAULT "" AFTER product_id',
               'SELECT "product_name 字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 company_name 字段（如果不存在）
SET @exist2 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'inquiry_order' AND column_name = 'company_name');
SET @sql2 := IF(@exist2 = 0, 
                'ALTER TABLE inquiry_order ADD COLUMN company_name VARCHAR(200) DEFAULT "" AFTER contact_phone',
                'SELECT "company_name 字段已存在"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 查看表结构
DESCRIBE inquiry_order;
