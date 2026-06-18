-- ========================================================-- 修改地址表，将 user_id 改为 wechat-- ========================================================-- 1. 添加 wechat 字段
ALTER TABLE user_address ADD COLUMN wechat VARCHAR(100) AFTER id;-- 2. 删除 user_id 字段
ALTER TABLE user_address DROP COLUMN user_id;-- 3. 修改字段名以匹配代码
ALTER TABLE user_address CHANGE receiver name VARCHAR(50) NOT NULL COMMENT '收货人姓名';
ALTER TABLE user_address CHANGE area district VARCHAR(50) COMMENT '区县';
ALTER TABLE user_address CHANGE detail_address detail VARCHAR(255) NOT NULL COMMENT '详细地址';-- 4. 添加索引
CREATE INDEX idx_wechat ON user_address(wechat);SELECT '地址表修改完成！' AS message;
