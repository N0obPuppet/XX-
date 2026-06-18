-- ========================================================
-- 亿城不锈钢小程序数据库脚本
-- 数据库名：yicheng_stainless_steel
-- 字符集：utf8mb4
-- 创建日期：2026-04-07
-- ========================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `yicheng_stainless_steel` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `yicheng_stainless_steel`;

-- ========================================================
-- 1. 用户相关表
-- ========================================================

-- 1.1 用户表
DROP TABLE IF EXISTS `user_info`;
CREATE TABLE `user_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` varchar(50) DEFAULT NULL COMMENT '用户名',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `wechat` varchar(50) DEFAULT NULL COMMENT '微信号',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `openid` varchar(100) DEFAULT NULL COMMENT '微信openid',
  `status` tinyint(1) NOT NULL DEFAULT '0' COMMENT '状态：0=正常，1=禁用',
  `last_login_time` datetime DEFAULT NULL COMMENT '最后登录时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  UNIQUE KEY `uk_openid` (`openid`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 1.2 用户地址表
DROP TABLE IF EXISTS `user_address`;
CREATE TABLE `user_address` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int(11) unsigned NOT NULL COMMENT '用户ID',
  `receiver` varchar(50) NOT NULL COMMENT '收货人',
  `phone` varchar(20) NOT NULL COMMENT '收货电话',
  `province` varchar(50) DEFAULT NULL COMMENT '省份',
  `city` varchar(50) DEFAULT NULL COMMENT '城市',
  `area` varchar(50) DEFAULT NULL COMMENT '区县',
  `detail_address` varchar(255) NOT NULL COMMENT '详细地址',
  `is_default` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否默认：0=否，1=是',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户地址表';

-- 1.3 用户收藏表
DROP TABLE IF EXISTS `user_collection`;
CREATE TABLE `user_collection` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int(11) unsigned NOT NULL COMMENT '用户ID',
  `product_id` int(11) unsigned NOT NULL COMMENT '产品ID',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户收藏表';

-- 1.4 用户浏览历史表
DROP TABLE IF EXISTS `user_browse_history`;
CREATE TABLE `user_browse_history` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int(11) unsigned NOT NULL COMMENT '用户ID',
  `product_id` int(11) unsigned NOT NULL COMMENT '产品ID',
  `browse_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '浏览时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_browse_time` (`browse_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户浏览历史表';

-- ========================================================
-- 2. 产品相关表
-- ========================================================

-- 2.1 产品分类表
DROP TABLE IF EXISTS `product_category`;
CREATE TABLE `product_category` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `parent_id` int(11) unsigned NOT NULL DEFAULT '0' COMMENT '父分类ID，0=一级分类',
  `name` varchar(50) NOT NULL COMMENT '分类名称',
  `icon` varchar(255) DEFAULT NULL COMMENT '分类图标',
  `sort_order` int(11) NOT NULL DEFAULT '0' COMMENT '排序序号',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态：0=禁用，1=启用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='产品分类表';

-- 2.2 产品表
DROP TABLE IF EXISTS `product_info`;
CREATE TABLE `product_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `category_id` int(11) unsigned NOT NULL COMMENT '分类ID',
  `name` varchar(100) NOT NULL COMMENT '产品名称',
  `material` varchar(50) DEFAULT NULL COMMENT '材质',
  `specification` varchar(100) DEFAULT NULL COMMENT '规格',
  `standard` varchar(50) DEFAULT NULL COMMENT '执行标准',
  `surface` varchar(50) DEFAULT NULL COMMENT '表面处理',
  `price_type` tinyint(1) NOT NULL DEFAULT '0' COMMENT '价格类型：0=面议，1=参考价',
  `price` decimal(10,2) DEFAULT '0.00' COMMENT '参考价格',
  `stock_status` tinyint(1) NOT NULL DEFAULT '0' COMMENT '库存状态：0=订货，1=现货',
  `images` json DEFAULT NULL COMMENT '产品图片数组',
  `description` text COMMENT '产品描述',
  `params` json DEFAULT NULL COMMENT '技术参数',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '上架状态：0=下架，1=上架',
  `view_count` int(11) NOT NULL DEFAULT '0' COMMENT '浏览次数',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_status` (`status`),
  KEY `idx_stock_status` (`stock_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='产品表';

-- 2.3 现货库存表
DROP TABLE IF EXISTS `stock_info`;
CREATE TABLE `stock_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `product_id` int(11) unsigned NOT NULL COMMENT '产品ID',
  `material` varchar(50) NOT NULL COMMENT '材质',
  `specification` varchar(100) NOT NULL COMMENT '规格',
  `warehouse` varchar(50) DEFAULT NULL COMMENT '仓库位置',
  `quantity` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '库存数量/重量',
  `unit` varchar(20) NOT NULL DEFAULT '吨' COMMENT '单位',
  `price` decimal(10,2) DEFAULT NULL COMMENT '参考单价',
  `min_order` decimal(10,2) DEFAULT '0.00' COMMENT '最小起订量',
  `can_retail` tinyint(1) NOT NULL DEFAULT '1' COMMENT '可零切：0=否，1=是',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态：0=售罄，1=在售',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_status` (`status`),
  KEY `idx_material` (`material`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='现货库存表';

-- ========================================================
-- 3. 订单相关表
-- ========================================================

-- 3.1 询价单表
DROP TABLE IF EXISTS `inquiry_order`;
CREATE TABLE `inquiry_order` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `inquiry_no` varchar(32) NOT NULL COMMENT '询价单号',
  `user_id` int(11) unsigned DEFAULT NULL COMMENT '用户ID',
  `product_id` int(11) unsigned DEFAULT NULL COMMENT '产品ID',
  `material` varchar(50) NOT NULL COMMENT '材质',
  `specification` varchar(100) NOT NULL COMMENT '规格',
  `quantity` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '数量',
  `delivery_address` varchar(255) DEFAULT NULL COMMENT '交货地址',
  `contact_name` varchar(50) NOT NULL COMMENT '联系人',
  `contact_phone` varchar(20) NOT NULL COMMENT '联系电话',
  `company_name` varchar(100) DEFAULT NULL COMMENT '公司名称',
  `remark` text COMMENT '备注需求',
  `status` tinyint(1) NOT NULL DEFAULT '0' COMMENT '状态：0=待报价，1=已报价，2=已关闭',
  `quoted_price` decimal(10,2) DEFAULT NULL COMMENT '报价金额',
  `quoted_remark` text COMMENT '报价备注',
  `quoted_time` datetime DEFAULT NULL COMMENT '报价时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inquiry_no` (`inquiry_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='询价单表';

-- 3.2 加工单表
DROP TABLE IF EXISTS `processing_order`;
CREATE TABLE `processing_order` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_no` varchar(32) NOT NULL COMMENT '加工单号',
  `user_id` int(11) unsigned DEFAULT NULL COMMENT '用户ID',
  `process_types` json NOT NULL COMMENT '加工类型数组',
  `material` varchar(100) NOT NULL COMMENT '材质要求',
  `drawings` json DEFAULT NULL COMMENT '图纸文件数组',
  `quantity` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '数量',
  `tolerance` varchar(100) DEFAULT NULL COMMENT '公差要求',
  `surface_req` varchar(100) DEFAULT NULL COMMENT '表面要求',
  `delivery_date` date NOT NULL COMMENT '交货时间',
  `usage` varchar(255) DEFAULT NULL COMMENT '用途说明',
  `contact_name` varchar(50) NOT NULL COMMENT '联系人',
  `contact_phone` varchar(20) NOT NULL COMMENT '联系电话',
  `company_name` varchar(100) DEFAULT NULL COMMENT '公司名称',
  `remark` text COMMENT '备注需求',
  `status` tinyint(1) NOT NULL DEFAULT '0' COMMENT '状态：0=待受理，1=已报价，2=生产中，3=已完成，4=已发货',
  `quoted_price` decimal(10,2) DEFAULT NULL COMMENT '报价金额',
  `quoted_remark` text COMMENT '报价备注',
  `quoted_time` datetime DEFAULT NULL COMMENT '报价时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='加工单表';

-- ========================================================
-- 4. 系统相关表
-- ========================================================

-- 4.1 后台管理员表
DROP TABLE IF EXISTS `admin_info`;
CREATE TABLE `admin_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(255) NOT NULL COMMENT '密码（加密存储）',
  `real_name` varchar(50) DEFAULT NULL COMMENT '真实姓名',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `role` tinyint(1) NOT NULL DEFAULT '1' COMMENT '角色：1=普通管理员，9=超级管理员',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态：0=禁用，1=启用',
  `last_login_time` datetime DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` varchar(50) DEFAULT NULL COMMENT '最后登录IP',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台管理员表';

-- 4.2 轮播图表
DROP TABLE IF EXISTS `banner_info`;
CREATE TABLE `banner_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `title` varchar(100) DEFAULT NULL COMMENT '标题',
  `image` varchar(255) NOT NULL COMMENT '图片URL',
  `link_type` tinyint(1) NOT NULL DEFAULT '0' COMMENT '链接类型：0=无，1=产品，2=页面',
  `link_value` varchar(255) DEFAULT NULL COMMENT '链接值',
  `sort_order` int(11) NOT NULL DEFAULT '0' COMMENT '排序序号',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态：0=禁用，1=启用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='轮播图表';

-- 4.3 留言表
DROP TABLE IF EXISTS `message_info`;
CREATE TABLE `message_info` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int(11) unsigned DEFAULT NULL COMMENT '用户ID',
  `name` varchar(50) NOT NULL COMMENT '姓名',
  `phone` varchar(20) NOT NULL COMMENT '电话',
  `company` varchar(100) DEFAULT NULL COMMENT '公司名称',
  `content` text NOT NULL COMMENT '留言内容',
  `reply` text COMMENT '回复内容',
  `reply_time` datetime DEFAULT NULL COMMENT '回复时间',
  `status` tinyint(1) NOT NULL DEFAULT '0' COMMENT '状态：0=待回复，1=已回复',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='留言表';

-- ========================================================
-- 5. 初始化数据
-- ========================================================

-- 初始化管理员账号（密码：123456，已MD5加密）
INSERT INTO `admin_info` (`username`, `password`, `real_name`, `role`, `status`) VALUES
('admin', 'e10adc3949ba59abbe56e057f20f883e', '超级管理员', 9, 1);

-- 初始化产品分类数据
INSERT INTO `product_category` (`id`, `parent_id`, `name`, `sort_order`, `status`) VALUES
(1, 0, '板材', 1, 1),
(2, 0, '卷材', 2, 1),
(3, 0, '管材', 3, 1),
(4, 0, '棒材', 4, 1),
(5, 0, '型材', 5, 1),
(6, 0, '高温合金', 6, 1),
(7, 0, '不锈钢丸', 7, 1),
(8, 0, '镍网', 8, 1);

-- 初始化二级分类
INSERT INTO `product_category` (`parent_id`, `name`, `sort_order`, `status`) VALUES
(1, '304', 1, 1),
(1, '316L', 2, 1),
(1, '2205', 3, 1),
(1, '2507', 4, 1),
(2, '304', 1, 1),
(2, '316L', 2, 1),
(3, '304', 1, 1),
(3, '316L', 2, 1);

-- 初始化轮播图数据
INSERT INTO `banner_info` (`title`, `image`, `link_type`, `sort_order`, `status`) VALUES
('不锈钢板材批发', '/images/banner1.jpg', 0, 1, 1),
('特种合金材料', '/images/banner2.jpg', 0, 2, 1),
('加工定制服务', '/images/banner3.jpg', 0, 3, 1);

-- ========================================================
-- 脚本执行完成
-- ========================================================
