-- 为产品表添加文档字段
-- 用于存储质保书、产品说明书、检测报告的URL

-- 检查并添加质保书字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'product_info' AND column_name = 'quality_cert');
SET @sql := IF(@exist = 0, 'ALTER TABLE product_info ADD COLUMN quality_cert VARCHAR(500) DEFAULT NULL COMMENT "质保书URL"', 'SELECT "quality_cert字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加产品说明书字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'product_info' AND column_name = 'manual_doc');
SET @sql := IF(@exist = 0, 'ALTER TABLE product_info ADD COLUMN manual_doc VARCHAR(500) DEFAULT NULL COMMENT "产品说明书URL"', 'SELECT "manual_doc字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加检测报告字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'product_info' AND column_name = 'test_report');
SET @sql := IF(@exist = 0, 'ALTER TABLE product_info ADD COLUMN test_report VARCHAR(500) DEFAULT NULL COMMENT "检测报告URL"', 'SELECT "test_report字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT '✅ 产品文档字段添加完成' AS result;
