-- ========================================================-- 更新数据库图片路径为随机实际图片（每个产品多张图片）-- ========================================================USE `yicheng_stainless_steel`;-- --------------------------------------------------------
-- 1. 更新产品图片（每个产品3张随机图片）
-- --------------------------------------------------------
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (1).png", "/images/特种不锈钢材料供应 (2).png", "/images/特种不锈钢材料供应 (3).png"]' WHERE `id` = 1;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (4).png", "/images/特种不锈钢材料供应 (5).png", "/images/特种不锈钢材料供应 (6).png"]' WHERE `id` = 2;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (7).png", "/images/特种不锈钢材料供应 (8).png", "/images/特种不锈钢材料供应 (9).png"]' WHERE `id` = 3;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应.png", "/images/banner1.png", "/images/banner2.png"]' WHERE `id` = 4;-- --------------------------------------------------------
-- 2. 更新轮播图图片（随机使用可用图片）
-- --------------------------------------------------------
UPDATE `banner_info` SET `image` = '/images/特种不锈钢材料供应 (1).png' WHERE `id` = 1;
UPDATE `banner_info` SET `image` = '/images/特种不锈钢材料供应 (3).png' WHERE `id` = 2;
UPDATE `banner_info` SET `image` = '/images/特种不锈钢材料供应 (5).png' WHERE `id` = 3;
UPDATE `banner_info` SET `image` = '/images/特种不锈钢材料供应 (7).png' WHERE `id` = 4;-- --------------------------------------------------------
-- 3. 更新用户头像（随机使用可用图片）
-- --------------------------------------------------------
UPDATE `user_info` SET `avatar` = '/images/1.png' WHERE `id` = 1;
UPDATE `user_info` SET `avatar` = '/images/banner1.png' WHERE `id` = 2;
UPDATE `user_info` SET `avatar` = '/images/banner3.png' WHERE `id` = 3;-- --------------------------------------------------------
-- 完成
-- --------------------------------------------------------
SELECT '图片路径随机更新完成！每个产品3张图片' AS message;
