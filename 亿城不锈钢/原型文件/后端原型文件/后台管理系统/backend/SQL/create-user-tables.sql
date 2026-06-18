-- ========================================================-- 创建用户相关表结构-- ========================================================

USE `yicheng_stainless_steel`;

-- 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `openid` VARCHAR(100) UNIQUE COMMENT '微信openid',
  `unionid` VARCHAR(100) COMMENT '微信unionid',
  `phone` VARCHAR(20) COMMENT '手机号',
  `nickname` VARCHAR(100) COMMENT '昵称',
  `avatar_url` VARCHAR(500) COMMENT '头像URL',
  `create_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `update_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 用户收藏表
CREATE TABLE IF NOT EXISTS `user_favorites` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `product_id` INT NOT NULL COMMENT '产品ID',
  `create_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户收藏表';

-- 用户浏览历史表
CREATE TABLE IF NOT EXISTS `user_history` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `product_id` INT NOT NULL COMMENT '产品ID',
  `product_name` VARCHAR(200) COMMENT '产品名称',
  `product_image` VARCHAR(500) COMMENT '产品图片',
  `view_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_view_time` (`view_time`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户浏览历史表';

-- 为现有订单表添加 user_id 字段（如果不存在）
SET @exist1 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'inquiry_order' AND column_name = 'user_id');
SET @sql1 := IF(@exist1 = 0, 
                'ALTER TABLE inquiry_order ADD COLUMN user_id INT DEFAULT 1 AFTER id',
                'SELECT "inquiry_order.user_id 字段已存在"');
PREPARE stmt1 FROM @sql1;
EXECUTE stmt1;
DEALLOCATE PREPARE stmt1;

SET @exist2 := (SELECT COUNT(*) FROM information_schema.columns 
                WHERE table_name = 'processing_order' AND column_name = 'user_id');
SET @sql2 := IF(@exist2 = 0, 
                'ALTER TABLE processing_order ADD COLUMN user_id INT DEFAULT 1 AFTER id',
                'SELECT "processing_order.user_id 字段已存在"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 查看表结构
DESCRIBE users;
DESCRIBE user_favorites;
DESCRIBE user_history;
DESCRIBE inquiry_order;
DESCRIBE processing_order;
