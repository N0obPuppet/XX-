-- ========================================================-- 修复 user_id 字段约束-- ========================================================USE `yicheng_stainless_steel`;-- 修改询价单表，允许 user_id 为空
ALTER TABLE `inquiry_order` MODIFY COLUMN `user_id` int(11) unsigned DEFAULT NULL COMMENT '用户ID';-- 修改加工单表，允许 user_id 为空
ALTER TABLE `processing_order` MODIFY COLUMN `user_id` int(11) unsigned DEFAULT NULL COMMENT '用户ID';SELECT 'user_id 字段修改完成！' AS message;
