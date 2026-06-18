-- 更新产品图片为JSON数组格式
USE `yicheng_stainless_steel`;

UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (1).png", "/images/特种不锈钢材料供应 (2).png", "/images/特种不锈钢材料供应 (3).png"]' WHERE `id` = 1;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (4).png", "/images/特种不锈钢材料供应 (5).png", "/images/特种不锈钢材料供应 (6).png"]' WHERE `id` = 2;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (7).png", "/images/特种不锈钢材料供应 (8).png", "/images/特种不锈钢材料供应 (9).png"]' WHERE `id` = 3;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应.png", "/images/banner1.png", "/images/banner2.png"]' WHERE `id` = 4;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (1).png", "/images/特种不锈钢材料供应 (3).png"]' WHERE `id` = 5;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (4).png", "/images/特种不锈钢材料供应 (6).png"]' WHERE `id` = 6;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应 (7).png", "/images/特种不锈钢材料供应 (9).png"]' WHERE `id` = 7;
UPDATE `product_info` SET `images` = '["/images/特种不锈钢材料供应.png", "/images/banner3.png"]' WHERE `id` = 8;

SELECT '产品图片更新完成！' AS message;
