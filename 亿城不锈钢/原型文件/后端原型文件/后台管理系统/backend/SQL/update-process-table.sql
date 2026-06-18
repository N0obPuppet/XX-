-- ========================================================-- 更新加工单表结构，添加缺失的字段-- ========================================================

USE `yicheng_stainless_steel`;

-- 添加 tolerance 字段（公差要求）
SET @exist := (SELECT COUNT(*) FROM information_schema.columns 
               WHERE table_name = 'processing_order' AND column_name = 'tolerance');
SET @sql := IF(@exist = 0, 
               'ALTER TABLE processing_order ADD COLUMN tolerance VARCHAR(50) DEFAULT "" AFTER quantity',
               'SELECT "tolerance 字段已存在"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 surface_req 字段（表面要求）
SET @exist2 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'surface_req');
SET @sql2 := IF(@exist2 = 0, 
                'ALTER TABLE processing_order ADD COLUMN surface_req VARCHAR(100) DEFAULT "" AFTER tolerance',
                'SELECT "surface_req 字段已存在"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 添加 delivery_date 字段（交货日期）
SET @exist3 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'delivery_date');
SET @sql3 := IF(@exist3 = 0, 
                'ALTER TABLE processing_order ADD COLUMN delivery_date DATE AFTER surface_req',
                'SELECT "delivery_date 字段已存在"');
PREPARE stmt3 FROM @sql3;
EXECUTE stmt3;
DEALLOCATE PREPARE stmt3;

-- 添加 usage 字段（用途说明）
SET @exist4 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'usage');
SET @sql4 := IF(@exist4 = 0, 
                'ALTER TABLE processing_order ADD COLUMN `usage` VARCHAR(500) DEFAULT "" AFTER delivery_date',
                'SELECT "usage 字段已存在"');
PREPARE stmt4 FROM @sql4;
EXECUTE stmt4;
DEALLOCATE PREPARE stmt4;

-- 添加 company_name 字段（公司名称）
SET @exist5 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'company_name');
SET @sql5 := IF(@exist5 = 0, 
                'ALTER TABLE processing_order ADD COLUMN company_name VARCHAR(200) DEFAULT "" AFTER contact_phone',
                'SELECT "company_name 字段已存在"');
PREPARE stmt5 FROM @sql5;
EXECUTE stmt5;
DEALLOCATE PREPARE stmt5;

-- 添加 drawings 字段（图纸文件JSON）
SET @exist6 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'drawings');
SET @sql6 := IF(@exist6 = 0, 
                'ALTER TABLE processing_order ADD COLUMN drawings TEXT AFTER remark',
                'SELECT "drawings 字段已存在"');
PREPARE stmt6 FROM @sql6;
EXECUTE stmt6;
DEALLOCATE PREPARE stmt6;

-- 查看表结构
DESCRIBE processing_order;
