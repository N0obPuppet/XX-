# 亿城不锈钢小程序 API 接口文档

## 一、接口规范

### 1.1 基础信息

| 项目 | 说明 |
|------|------|
| 接口前缀 | `/api` |
| 请求协议 | HTTPS |
| 数据格式 | JSON |
| 字符编码 | UTF-8 |

### 1.2 通用请求头

```http
Content-Type: application/json
Authorization: Bearer {token}  // 需要登录的接口
```

### 1.3 通用响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 1.4 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，需要登录 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 二、手机端接口

### 2.1 产品相关接口

#### 2.1.1 查询产品分类

- **接口地址**：`GET /api/product/category`
- **接口说明**：获取产品一级、二级分类列表
- **请求参数**：无

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "板材",
      "icon": "/images/category/plate.png",
      "children": [
        {
          "id": 9,
          "name": "304"
        },
        {
          "id": 10,
          "name": "316L"
        }
      ]
    }
  ]
}
```

---

#### 2.1.2 查询产品列表

- **接口地址**：`GET /api/product/list`
- **接口说明**：根据条件查询产品列表
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category_id | int | 否 | 分类ID |
| material | string | 否 | 材质 |
| surface | string | 否 | 表面处理 |
| stock_status | int | 否 | 库存状态：0=订货，1=现货 |
| keyword | string | 否 | 搜索关键词 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 100,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "name": "304不锈钢冷轧板",
        "material": "304",
        "specification": "2.0×1219×2438",
        "surface": "2B",
        "price_type": 1,
        "price": 18500.00,
        "stock_status": 1,
        "images": ["/images/product1.jpg"],
        "status": 1
      }
    ]
  }
}
```

---

#### 2.1.3 查询产品详情

- **接口地址**：`GET /api/product/detail`
- **接口说明**：获取产品详细信息
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "category_id": 1,
    "name": "304不锈钢冷轧板",
    "material": "304",
    "specification": "2.0×1219×2438",
    "standard": "GB/T 3280-2015",
    "surface": "2B",
    "price_type": 1,
    "price": 18500.00,
    "stock_status": 1,
    "images": ["/images/product1.jpg", "/images/product2.jpg"],
    "description": "产品描述...",
    "params": {
      "density": "7.93g/cm³",
      "hardness": "HB 187"
    },
    "view_count": 1000,
    "is_collected": false
  }
}
```

---

### 2.2 现货相关接口

#### 2.2.1 查询现货列表

- **接口地址**：`GET /api/stock/list`
- **接口说明**：查询现货库存列表
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| material | string | 否 | 材质 |
| warehouse | string | 否 | 仓库 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 50,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "material": "304",
        "specification": "2.0×1219×2438",
        "warehouse": "一号仓库",
        "quantity": 50.50,
        "unit": "吨",
        "price": 18500.00,
        "can_retail": 1,
        "status": 1
      }
    ]
  }
}
```

---

#### 2.2.2 查询现货详情

- **接口地址**：`GET /api/stock/detail`
- **接口说明**：获取现货详情
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 库存ID |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "product_id": 1,
    "material": "304",
    "specification": "2.0×1219×2438",
    "warehouse": "一号仓库",
    "quantity": 50.50,
    "unit": "吨",
    "price": 18500.00,
    "min_order": 1.00,
    "can_retail": 1,
    "status": 1
  }
}
```

---

### 2.3 询价相关接口

#### 2.3.1 提交询价单

- **接口地址**：`POST /api/inquiry/submit`
- **接口说明**：用户提交询价单
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 否 | 产品ID |
| material | string | 是 | 材质 |
| specification | string | 是 | 规格 |
| quantity | decimal | 是 | 数量 |
| delivery_address | string | 否 | 交货地址 |
| contact_name | string | 是 | 联系人 |
| contact_phone | string | 是 | 联系电话 |
| company_name | string | 否 | 公司名称 |
| remark | string | 否 | 备注 |

**请求示例**：
```json
{
  "product_id": 1,
  "material": "304",
  "specification": "2.0×1219×2438",
  "quantity": 10,
  "contact_name": "张三",
  "contact_phone": "13800138000",
  "remark": "急需"
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "提交成功",
  "data": {
    "inquiry_no": "XQ202604070001"
  }
}
```

---

#### 2.3.2 查询我的询价单列表

- **接口地址**：`GET /api/inquiry/my_list`
- **接口说明**：查询当前用户的询价单列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态筛选 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 10,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "inquiry_no": "XQ202604070001",
        "material": "304",
        "specification": "2.0×1219×2438",
        "quantity": 10,
        "status": 0,
        "status_text": "待报价",
        "create_time": "2026-04-07 10:00:00"
      }
    ]
  }
}
```

---

#### 2.3.3 查询询价单详情

- **接口地址**：`GET /api/inquiry/detail`
- **接口说明**：查询询价单详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "inquiry_no": "XQ202604070001",
    "material": "304",
    "specification": "2.0×1219×2438",
    "quantity": 10,
    "delivery_address": "江苏省无锡市",
    "contact_name": "张三",
    "contact_phone": "13800138000",
    "company_name": "某某公司",
    "remark": "急需",
    "status": 1,
    "quoted_price": 18000.00,
    "quoted_remark": "量大从优",
    "quoted_time": "2026-04-07 12:00:00",
    "create_time": "2026-04-07 10:00:00"
  }
}
```

---

### 2.4 加工相关接口

#### 2.4.1 提交加工单

- **接口地址**：`POST /api/process/submit`
- **接口说明**：用户提交加工定制单
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| process_types | array | 是 | 加工类型 |
| material | string | 是 | 材质要求 |
| quantity | decimal | 是 | 数量 |
| delivery_date | string | 是 | 交货时间，格式：YYYY-MM-DD |
| contact_name | string | 是 | 联系人 |
| contact_phone | string | 是 | 联系电话 |
| drawings | array | 否 | 图纸文件URL数组 |
| tolerance | string | 否 | 公差要求 |
| surface_req | string | 否 | 表面要求 |
| usage | string | 否 | 用途说明 |
| company_name | string | 否 | 公司名称 |
| remark | string | 否 | 备注 |

**请求示例**：
```json
{
  "process_types": ["切割", "折弯"],
  "material": "304不锈钢板",
  "quantity": 100,
  "delivery_date": "2026-04-30",
  "contact_name": "张三",
  "contact_phone": "13800138000",
  "remark": "精度要求高"
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "提交成功",
  "data": {
    "order_no": "JG202604070001"
  }
}
```

---

#### 2.4.2 查询我的加工单列表

- **接口地址**：`GET /api/process/my_list`
- **接口说明**：查询当前用户的加工单列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态筛选 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 5,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "order_no": "JG202604070001",
        "process_types": ["切割", "折弯"],
        "material": "304不锈钢板",
        "quantity": 100,
        "status": 0,
        "status_text": "待受理",
        "create_time": "2026-04-07 10:00:00"
      }
    ]
  }
}
```

---

#### 2.4.3 查询加工单详情

- **接口地址**：`GET /api/process/detail`
- **接口说明**：查询加工单详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 加工单ID |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "order_no": "JG202604070001",
    "process_types": ["切割", "折弯"],
    "material": "304不锈钢板",
    "quantity": 100,
    "delivery_date": "2026-04-30",
    "contact_name": "张三",
    "contact_phone": "13800138000",
    "status": 1,
    "quoted_price": 5000.00,
    "quoted_remark": "含运费",
    "create_time": "2026-04-07 10:00:00"
  }
}
```

---

### 2.5 用户相关接口

#### 2.5.1 微信登录

- **接口地址**：`POST /api/user/login`
- **接口说明**：微信小程序登录
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| code | string | 是 | 微信登录临时code |
| user_info | object | 否 | 用户信息（需用户授权） |

**响应示例**：
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 7200,
    "user_info": {
      "id": 1,
      "username": "用户123",
      "avatar": "https://...",
      "phone": "13800138000"
    }
  }
}
```

---

#### 2.5.2 查询个人信息

- **接口地址**：`GET /api/user/info`
- **接口说明**：获取当前登录用户信息
- **请求头**：`Authorization: Bearer {token}`

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "用户123",
    "phone": "13800138000",
    "wechat": "wx123",
    "avatar": "https://...",
    "last_login_time": "2026-04-07 10:00:00"
  }
}
```

---

#### 2.5.3 修改个人信息

- **接口地址**：`POST /api/user/update`
- **接口说明**：修改用户信息
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | string | 否 | 用户名 |
| phone | string | 否 | 手机号 |
| avatar | string | 否 | 头像URL |

---

#### 2.5.4 查询浏览历史

- **接口地址**：`GET /api/user/browse_history`
- **接口说明**：查询用户浏览历史
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 20,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "product_id": 1,
        "product_name": "304不锈钢冷轧板",
        "product_image": "/images/product1.jpg",
        "browse_time": "2026-04-07 10:00:00"
      }
    ]
  }
}
```

---

#### 2.5.5 查询我的收藏

- **接口地址**：`GET /api/user/collection`
- **接口说明**：查询用户收藏的产品
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 10,
    "page": 1,
    "page_size": 10,
    "list": [
      {
        "id": 1,
        "product_id": 1,
        "product_name": "304不锈钢冷轧板",
        "product_image": "/images/product1.jpg",
        "price": 18500.00,
        "create_time": "2026-04-07 10:00:00"
      }
    ]
  }
}
```

---

#### 2.5.6 添加/取消收藏

- **接口地址**：`POST /api/user/collect`
- **接口说明**：添加或取消收藏产品
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |
| action | string | 是 | 操作：add=添加，cancel=取消 |

---

#### 2.5.7 查询收货地址列表

- **接口地址**：`GET /api/user/address_list`
- **接口说明**：查询用户收货地址
- **请求头**：`Authorization: Bearer {token}`

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "receiver": "张三",
      "phone": "13800138000",
      "province": "江苏省",
      "city": "无锡市",
      "area": "滨湖区",
      "detail_address": "XX路XX号",
      "is_default": 1
    }
  ]
}
```

---

#### 2.5.8 新增收货地址

- **接口地址**：`POST /api/user/address_add`
- **接口说明**：新增收货地址
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| receiver | string | 是 | 收货人 |
| phone | string | 是 | 收货电话 |
| province | string | 否 | 省份 |
| city | string | 否 | 城市 |
| area | string | 否 | 区县 |
| detail_address | string | 是 | 详细地址 |
| is_default | int | 否 | 是否默认：0=否，1=是 |

---

#### 2.5.9 修改收货地址

- **接口地址**：`POST /api/user/address_update`
- **接口说明**：修改收货地址
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 地址ID |
| receiver | string | 是 | 收货人 |
| phone | string | 是 | 收货电话 |
| province | string | 否 | 省份 |
| city | string | 否 | 城市 |
| area | string | 否 | 区县 |
| detail_address | string | 是 | 详细地址 |
| is_default | int | 否 | 是否默认 |

---

#### 2.5.10 删除收货地址

- **接口地址**：`POST /api/user/address_delete`
- **接口说明**：删除收货地址
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 地址ID |

---

#### 2.5.11 设置默认地址

- **接口地址**：`POST /api/user/address_default`
- **接口说明**：设置默认收货地址
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 地址ID |

---

### 2.6 其他接口

#### 2.6.1 查询首页轮播图

- **接口地址**：`GET /api/banner/list`
- **接口说明**：获取首页轮播图列表
- **请求参数**：无

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "title": "不锈钢板材批发",
      "image": "/images/banner1.jpg",
      "link_type": 0,
      "link_value": ""
    }
  ]
}
```

---

#### 2.6.2 提交留言

- **接口地址**：`POST /api/message/submit`
- **接口说明**：用户提交留言
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 姓名 |
| phone | string | 是 | 电话 |
| company | string | 否 | 公司名称 |
| content | string | 是 | 留言内容 |

**响应示例**：
```json
{
  "code": 200,
  "message": "提交成功",
  "data": {
    "id": 1
  }
}
```

---

#### 2.6.3 获取联系信息

- **接口地址**：`GET /api/contact/info`
- **接口说明**：获取公司联系信息
- **请求参数**：无

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "company_name": "亿城不锈钢特种材料有限公司",
    "address": "江苏省无锡市XX区XX路XX号",
    "phone": "0510-XXXXXXXX",
    "mobile": "138XXXXXXXX",
    "email": "contact@example.com",
    "work_time": "周一至周六 8:00-18:00",
    "latitude": 31.5,
    "longitude": 120.3
  }
}
```

---

## 三、后台管理接口

### 3.1 管理员登录

#### 3.1.1 管理员登录

- **接口地址**：`POST /api/admin/login`
- **接口说明**：后台管理员登录
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码（MD5加密） |

**响应示例**：
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 7200,
    "admin_info": {
      "id": 1,
      "username": "admin",
      "real_name": "超级管理员",
      "role": 9
    }
  }
}
```

---

### 3.2 产品管理接口

#### 3.2.1 新增产品

- **接口地址**：`POST /api/admin/product/add`
- **接口说明**：新增产品
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category_id | int | 是 | 分类ID |
| name | string | 是 | 产品名称 |
| material | string | 否 | 材质 |
| specification | string | 否 | 规格 |
| standard | string | 否 | 执行标准 |
| surface | string | 否 | 表面处理 |
| price_type | int | 否 | 价格类型 |
| price | decimal | 否 | 参考价格 |
| stock_status | int | 否 | 库存状态 |
| images | array | 否 | 产品图片数组 |
| description | string | 否 | 产品描述 |
| params | object | 否 | 技术参数 |

---

#### 3.2.2 修改产品

- **接口地址**：`POST /api/admin/product/update`
- **接口说明**：修改产品信息
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |
| ... | ... | ... | 其他字段同新增 |

---

#### 3.2.3 删除产品

- **接口地址**：`POST /api/admin/product/delete`
- **接口说明**：删除产品（逻辑删除）
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |

---

#### 3.2.4 查询产品列表

- **接口地址**：`GET /api/admin/product/list`
- **接口说明**：查询产品列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category_id | int | 否 | 分类ID |
| keyword | string | 否 | 关键词 |
| status | int | 否 | 状态 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.2.5 上下架产品

- **接口地址**：`POST /api/admin/product/status`
- **接口说明**：修改产品上下架状态
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |
| status | int | 是 | 状态：0=下架，1=上架 |

---

### 3.3 库存管理接口

#### 3.3.1 新增库存

- **接口地址**：`POST /api/admin/stock/add`
- **接口说明**：新增现货库存
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |
| material | string | 是 | 材质 |
| specification | string | 是 | 规格 |
| warehouse | string | 否 | 仓库 |
| quantity | decimal | 是 | 数量 |
| price | decimal | 否 | 单价 |
| can_retail | int | 否 | 可零切 |

---

#### 3.3.2 修改库存

- **接口地址**：`POST /api/admin/stock/update`
- **接口说明**：修改库存信息
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 库存ID |
| ... | ... | ... | 其他字段同新增 |

---

#### 3.3.3 删除库存

- **接口地址**：`POST /api/admin/stock/delete`
- **接口说明**：删除库存
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 库存ID |

---

#### 3.3.4 查询库存列表

- **接口地址**：`GET /api/admin/stock/list`
- **接口说明**：查询库存列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| material | string | 否 | 材质 |
| warehouse | string | 否 | 仓库 |
| status | int | 否 | 状态 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

### 3.4 询价管理接口

#### 3.4.1 查询询价单列表

- **接口地址**：`GET /api/admin/inquiry/list`
- **接口说明**：查询询价单列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态 |
| start_date | string | 否 | 开始日期 |
| end_date | string | 否 | 结束日期 |
| keyword | string | 否 | 关键词 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.4.2 查看询价单详情

- **接口地址**：`GET /api/admin/inquiry/detail`
- **接口说明**：查看询价单详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |

---

#### 3.4.3 修改询价单状态

- **接口地址**：`POST /api/admin/inquiry/status`
- **接口说明**：修改询价单状态并报价
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |
| status | int | 是 | 状态：1=已报价，2=已关闭 |
| quoted_price | decimal | 否 | 报价金额 |
| quoted_remark | string | 否 | 报价备注 |

---

#### 3.4.4 导出询价单

- **接口地址**：`GET /api/admin/inquiry/export`
- **接口说明**：导出询价单数据
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态 |
| start_date | string | 否 | 开始日期 |
| end_date | string | 否 | 结束日期 |

**响应**：返回Excel文件流

---

### 3.5 加工管理接口

#### 3.5.1 查询加工单列表

- **接口地址**：`GET /api/admin/process/list`
- **接口说明**：查询加工单列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态 |
| start_date | string | 否 | 开始日期 |
| end_date | string | 否 | 结束日期 |
| keyword | string | 否 | 关键词 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.5.2 查看加工单详情

- **接口地址**：`GET /api/admin/process/detail`
- **接口说明**：查看加工单详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 加工单ID |

---

#### 3.5.3 修改加工单状态

- **接口地址**：`POST /api/admin/process/status`
- **接口说明**：修改加工单状态
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 加工单ID |
| status | int | 是 | 状态：1=已报价，2=生产中，3=已完成，4=已发货 |
| quoted_price | decimal | 否 | 报价金额 |
| quoted_remark | string | 否 | 报价备注 |

---

### 3.6 用户管理接口

#### 3.6.1 查询用户列表

- **接口地址**：`GET /api/admin/user/list`
- **接口说明**：查询用户列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态 |
| keyword | string | 否 | 关键词（手机号/用户名） |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.6.2 查看用户详情

- **接口地址**：`GET /api/admin/user/detail`
- **接口说明**：查看用户详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 用户ID |

---

#### 3.6.3 修改用户状态

- **接口地址**：`POST /api/admin/user/status`
- **接口说明**：修改用户状态
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 用户ID |
| status | int | 是 | 状态：0=正常，1=禁用 |

---

#### 3.6.4 查询用户地址

- **接口地址**：`GET /api/admin/user/address`
- **接口说明**：查询用户地址列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| user_id | int | 是 | 用户ID |

---

#### 3.6.5 查询用户收藏

- **接口地址**：`GET /api/admin/user/collection`
- **接口说明**：查询用户收藏
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| user_id | int | 是 | 用户ID |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.6.6 查询用户浏览历史

- **接口地址**：`GET /api/admin/user/browse_history`
- **接口说明**：查询用户浏览历史
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| user_id | int | 是 | 用户ID |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

### 3.7 轮播图管理接口

#### 3.7.1 查询轮播图列表

- **接口地址**：`GET /api/admin/banner/list`
- **接口说明**：查询轮播图列表
- **请求头**：`Authorization: Bearer {token}`

---

#### 3.7.2 新增轮播图

- **接口地址**：`POST /api/admin/banner/add`
- **接口说明**：新增轮播图
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | string | 否 | 标题 |
| image | string | 是 | 图片URL |
| link_type | int | 否 | 链接类型 |
| link_value | string | 否 | 链接值 |
| sort_order | int | 否 | 排序 |

---

#### 3.7.3 修改轮播图

- **接口地址**：`POST /api/admin/banner/update`
- **接口说明**：修改轮播图
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 轮播图ID |
| ... | ... | ... | 其他字段同新增 |

---

#### 3.7.4 删除轮播图

- **接口地址**：`POST /api/admin/banner/delete`
- **接口说明**：删除轮播图
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 轮播图ID |

---

### 3.8 留言管理接口

#### 3.8.1 查询留言列表

- **接口地址**：`GET /api/admin/message/list`
- **接口说明**：查询留言列表
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

#### 3.8.2 查看留言详情

- **接口地址**：`GET /api/admin/message/detail`
- **接口说明**：查看留言详情
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 留言ID |

---

#### 3.8.3 回复留言

- **接口地址**：`POST /api/admin/message/reply`
- **接口说明**：回复用户留言
- **请求头**：`Authorization: Bearer {token}`
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 留言ID |
| reply | string | 是 | 回复内容 |

---

## 四、接口汇总表

### 4.1 手机端接口

| 序号 | 接口地址 | 请求方式 | 接口说明 |
|------|----------|----------|----------|
| 1 | /api/product/category | GET | 查询产品分类 |
| 2 | /api/product/list | GET | 查询产品列表 |
| 3 | /api/product/detail | GET | 查询产品详情 |
| 4 | /api/stock/list | GET | 查询现货列表 |
| 5 | /api/stock/detail | GET | 查询现货详情 |
| 6 | /api/inquiry/submit | POST | 提交询价单 |
| 7 | /api/inquiry/my_list | GET | 查询我的询价单 |
| 8 | /api/inquiry/detail | GET | 查询询价单详情 |
| 9 | /api/process/submit | POST | 提交加工单 |
| 10 | /api/process/my_list | GET | 查询我的加工单 |
| 11 | /api/process/detail | GET | 查询加工单详情 |
| 12 | /api/user/login | POST | 微信登录 |
| 13 | /api/user/info | GET | 查询个人信息 |
| 14 | /api/user/update | POST | 修改个人信息 |
| 15 | /api/user/browse_history | GET | 查询浏览历史 |
| 16 | /api/user/collection | GET | 查询我的收藏 |
| 17 | /api/user/collect | POST | 添加/取消收藏 |
| 18 | /api/user/address_list | GET | 查询地址列表 |
| 19 | /api/user/address_add | POST | 新增地址 |
| 20 | /api/user/address_update | POST | 修改地址 |
| 21 | /api/user/address_delete | POST | 删除地址 |
| 22 | /api/user/address_default | POST | 设置默认地址 |
| 23 | /api/banner/list | GET | 查询轮播图 |
| 24 | /api/message/submit | POST | 提交留言 |
| 25 | /api/contact/info | GET | 获取联系信息 |

### 4.2 后台管理接口

| 序号 | 接口地址 | 请求方式 | 接口说明 |
|------|----------|----------|----------|
| 1 | /api/admin/login | POST | 管理员登录 |
| 2 | /api/admin/product/add | POST | 新增产品 |
| 3 | /api/admin/product/update | POST | 修改产品 |
| 4 | /api/admin/product/delete | POST | 删除产品 |
| 5 | /api/admin/product/list | GET | 查询产品列表 |
| 6 | /api/admin/product/status | POST | 上下架产品 |
| 7 | /api/admin/stock/add | POST | 新增库存 |
| 8 | /api/admin/stock/update | POST | 修改库存 |
| 9 | /api/admin/stock/delete | POST | 删除库存 |
| 10 | /api/admin/stock/list | GET | 查询库存列表 |
| 11 | /api/admin/inquiry/list | GET | 查询询价单列表 |
| 12 | /api/admin/inquiry/detail | GET | 查看询价单详情 |
| 13 | /api/admin/inquiry/status | POST | 修改询价单状态 |
| 14 | /api/admin/inquiry/export | GET | 导出询价单 |
| 15 | /api/admin/process/list | GET | 查询加工单列表 |
| 16 | /api/admin/process/detail | GET | 查看加工单详情 |
| 17 | /api/admin/process/status | POST | 修改加工单状态 |
| 18 | /api/admin/user/list | GET | 查询用户列表 |
| 19 | /api/admin/user/detail | GET | 查看用户详情 |
| 20 | /api/admin/user/status | POST | 修改用户状态 |
| 21 | /api/admin/user/address | GET | 查询用户地址 |
| 22 | /api/admin/user/collection | GET | 查询用户收藏 |
| 23 | /api/admin/user/browse_history | GET | 查询用户浏览历史 |
| 24 | /api/admin/banner/list | GET | 查询轮播图列表 |
| 25 | /api/admin/banner/add | POST | 新增轮播图 |
| 26 | /api/admin/banner/update | POST | 修改轮播图 |
| 27 | /api/admin/banner/delete | POST | 删除轮播图 |
| 28 | /api/admin/message/list | GET | 查询留言列表 |
| 29 | /api/admin/message/detail | GET | 查看留言详情 |
| 30 | /api/admin/message/reply | POST | 回复留言 |

---

**文档版本**：V1.0  
**最后更新**：2026-04-07
