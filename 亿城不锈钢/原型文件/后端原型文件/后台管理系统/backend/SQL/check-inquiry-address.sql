-- 查看最近几条询价单的地址信息
SELECT 
    inquiry_no,
    product_name,
    delivery_address,
    contact_name,
    contact_phone,
    remark,
    create_time
FROM inquiry_order 
ORDER BY id DESC 
LIMIT 5;
