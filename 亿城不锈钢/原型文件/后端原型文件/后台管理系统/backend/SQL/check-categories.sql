-- 查看所有分类的id和parent_id
USE `yicheng_stainless_steel`;

SELECT id, name, parent_id, 
       CASE WHEN parent_id = 0 THEN '一级分类' ELSE '二级分类' END as type
FROM product_category 
ORDER BY parent_id, id;
