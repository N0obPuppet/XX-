-- ========================================================
-- 更新表结构，使用微信号(wechat)作为用户标识
-- ========================================================

-- 1. 为inquiry_order表添加wechat字段
ALTER TABLE inquiry_order ADD COLUMN wechat VARCHAR(100) AFTER id;

-- 2. 为processing_order表添加wechat字段
ALTER TABLE processing_order ADD COLUMN wechat VARCHAR(100) AFTER id;

-- 3. 为user_favorites表添加wechat字段
ALTER TABLE user_favorites ADD COLUMN wechat VARCHAR(100) AFTER id;

-- 4. 为user_history表添加wechat字段
ALTER TABLE user_history ADD COLUMN wechat VARCHAR(100) AFTER id;

-- 5. 删除user_favorites表的user_id字段
ALTER TABLE user_favorites DROP COLUMN user_id;

-- 6. 删除user_history表的user_id字段
ALTER TABLE user_history DROP COLUMN user_id;

-- 7. 为user_favorites表添加唯一索引（wechat + product_id）
ALTER TABLE user_favorites ADD UNIQUE INDEX uk_wechat_product (wechat, product_id);

-- 8. 为user_history表添加索引
ALTER TABLE user_history ADD INDEX idx_wechat (wechat);

-- 9. 为inquiry_order表添加索引
ALTER TABLE inquiry_order ADD INDEX idx_wechat (wechat);

-- 10. 为processing_order表添加索引
ALTER TABLE processing_order ADD INDEX idx_wechat (wechat);

SELECT '表结构更新完成！' AS message;
