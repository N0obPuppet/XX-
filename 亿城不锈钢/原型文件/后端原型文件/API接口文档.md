# 亿诚不锈钢特种材料有限公司 - API接口文档

## 基础信息

- **服务地址**: `http://localhost:3000`
- **API前缀**: `/api`
- **完整地址示例**: `http://localhost:3000/api/product/list`
- **数据格式**: JSON
- **字符编码**: UTF-8

---

## 响应格式

所有接口返回统一格式：

```json
{
  "code": 200,        // 状态码：200成功，其他为错误码
  "message": "success", // 提示信息
  "data": {}          // 返回数据
}
```

### 状态码说明

| 状态码 | 含义 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未登录或登录已过期 |
| 403 | 无权限访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 认证方式

### 后台管理接口
使用 JWT Token 认证，在请求头中携带：
```
Authorization: Bearer <token>
```

### 小程序用户接口
使用 JWT Token 认证，在请求头中携带：
```
Authorization: Bearer <token>
```

Token 通过登录接口获取，有效期7天。

---

## 一、公共接口

### 1. 图片上传

**接口地址**: `POST /api/upload`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | File | 是 | 图片文件 |

**响应示例**:
```json
{
  "code": 200,
  "message": "上传成功",
  "data": {
    "url": "/images/uploads/1234567890.jpg",
    "absolute_url": "http://localhost:3000/images/uploads/1234567890.jpg"
  }
}
```

---

## 二、管理员接口

### 1. 管理员登录

**接口地址**: `POST /api/admin/login`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码（明文或MD5） |

**响应示例**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 7200,
    "admin_info": {
      "id": "1",
      "username": "admin",
      "real_name": "超级管理员",
      "role": 9
    }
  }
}
```

**默认账号**: admin / 123456

---

### 2. 产品分类管理

#### 2.1 获取分类列表（后台）
**接口地址**: `GET /api/admin/category/list`

**请求头**: Authorization: Bearer {token}

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "不锈钢板",
      "parent_id": 0,
      "sort_order": 1,
      "status": 1,
      "icon": "/images/category/icon1.png",
      "children": [...]
    }
  ]
}
```

#### 2.2 添加分类
**接口地址**: `POST /api/admin/category/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 分类名称 |
| parent_id | int | 否 | 父分类ID，默认0 |
| sort_order | int | 否 | 排序序号 |
| status | int | 否 | 状态：0-禁用，1-启用 |
| icon | string | 否 | 图标URL |

#### 2.3 更新分类
**接口地址**: `POST /api/admin/category/update`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 分类ID |
| name | string | 是 | 分类名称 |
| parent_id | int | 否 | 父分类ID |
| sort_order | int | 否 | 排序序号 |
| status | int | 否 | 状态 |
| icon | string | 否 | 图标URL |

#### 2.4 删除分类
**接口地址**: `POST /api/admin/category/delete`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 分类ID |

#### 2.5 更新分类状态
**接口地址**: `POST /api/admin/category/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 分类ID |
| status | int | 是 | 状态：0-禁用，1-启用 |

---

### 3. 产品管理

#### 3.1 获取产品列表（后台）
**接口地址**: `GET /api/admin/product/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category_id | int | 否 | 分类ID |
| material | string | 否 | 材质 |
| keyword | string | 否 | 关键词搜索 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

**响应示例**:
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
        "name": "304不锈钢板",
        "material": "304",
        "specification": "2.0×1219×2438",
        "price": 15000.00,
        "status": 1
      }
    ]
  }
}
```

#### 3.2 获取产品详情（后台）
**接口地址**: `GET /api/admin/product/detail`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |

#### 3.3 添加产品
**接口地址**: `POST /api/admin/product/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 产品名称 |
| category_id | int | 否 | 分类ID |
| material | string | 否 | 材质 |
| specification | string | 否 | 规格 |
| standard | string | 否 | 执行标准 |
| surface | string | 否 | 表面状态 |
| tolerance | string | 否 | 公差范围 |
| stock_status | string | 否 | 库存状态：现货/期货 |
| price_type | string | 否 | 价格类型：参考价/面议 |
| price | decimal | 否 | 参考价格 |
| description | string | 否 | 产品描述 |
| images | array | 否 | 图片URL数组 |
| documents | array | 否 | 文档数组 |
| status | int | 否 | 状态：0-下架，1-上架 |

#### 3.4 更新产品
**接口地址**: `POST /api/admin/product/update`

**请求头**: Authorization: Bearer {token}

**请求参数**: 同添加产品，需包含 `id`

#### 3.5 删除产品
**接口地址**: `POST /api/admin/product/delete`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |

#### 3.6 更新产品状态
**接口地址**: `POST /api/admin/product/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |
| status | int | 是 | 状态：0-下架，1-上架 |

---

### 4. 库存管理

#### 4.1 获取库存列表（后台）
**接口地址**: `GET /api/admin/stock/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| material | string | 否 | 材质 |
| warehouse | string | 否 | 仓库 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 4.2 获取库存详情（后台）
**接口地址**: `GET /api/admin/stock/detail`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 库存ID |

#### 4.3 添加库存
**接口地址**: `POST /api/admin/stock/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| material | string | 是 | 材质 |
| specification | string | 是 | 规格 |
| warehouse | string | 否 | 仓库 |
| quantity | decimal | 否 | 库存数量(吨) |
| weight | decimal | 否 | 单件重量(kg) |
| price | decimal | 否 | 单价(元/kg) |
| manufacturer | string | 否 | 生产厂家 |
| status | int | 否 | 状态：0-不可用，1-可用 |

#### 4.4 更新库存
**接口地址**: `POST /api/admin/stock/update`

**请求头**: Authorization: Bearer {token}

**请求参数**: 同添加库存，需包含 `id`

#### 4.5 删除库存
**接口地址**: `POST /api/admin/stock/delete`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 库存ID |

---

### 5. 询价单管理

#### 5.1 获取询价单列表（后台）
**接口地址**: `GET /api/admin/inquiry/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态：0-待报价，1-已报价，2-已关闭 |
| keyword | string | 否 | 关键词搜索 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 5.2 获取询价单详情（后台）
**接口地址**: `GET /api/admin/inquiry/detail`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |

#### 5.3 更新询价单状态
**接口地址**: `POST /api/admin/inquiry/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |
| status | int | 是 | 状态：0-待报价，1-已报价，2-已关闭 |
| quoted_price | decimal | 否 | 报价金额（状态为1时必填） |

---

### 6. 加工订单管理

#### 6.1 获取加工订单列表（后台）
**接口地址**: `GET /api/admin/process/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态：0-待处理，1-已报价，2-生产中，3-已完成，4-已取消 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 6.2 获取加工订单详情（后台）
**接口地址**: `GET /api/admin/process/detail`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 订单ID |

#### 6.3 更新加工订单状态
**接口地址**: `POST /api/admin/process/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 订单ID |
| status | int | 是 | 状态 |
| quoted_price | decimal | 否 | 报价金额 |

---

### 7. 用户管理

#### 7.1 获取用户列表（后台）
**接口地址**: `GET /api/admin/user/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| keyword | string | 否 | 关键词搜索 |
| status | int | 否 | 状态 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 7.2 更新用户状态
**接口地址**: `POST /api/admin/user/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 用户ID |
| status | int | 是 | 状态：0-禁用，1-启用 |

---

### 8. 轮播图管理

#### 8.1 获取轮播图列表（后台）
**接口地址**: `GET /api/admin/banner/list`

**请求头**: Authorization: Bearer {token}

#### 8.2 添加轮播图
**接口地址**: `POST /api/admin/banner/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | string | 是 | 标题 |
| image_url | string | 是 | 图片URL |
| link_type | string | 否 | 链接类型：none-无，product-产品，url-外部链接 |
| link_value | string | 否 | 链接值 |
| sort_order | int | 否 | 排序序号 |
| status | int | 否 | 状态 |

#### 8.3 更新轮播图
**接口地址**: `POST /api/admin/banner/update`

**请求头**: Authorization: Bearer {token}

**请求参数**: 同添加轮播图，需包含 `id`

#### 8.4 删除轮播图
**接口地址**: `POST /api/admin/banner/delete`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 轮播图ID |

#### 8.5 更新轮播图状态
**接口地址**: `POST /api/admin/banner/status`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 轮播图ID |
| status | int | 是 | 状态 |

---

### 9. 留言管理

#### 9.1 获取留言列表（后台）
**接口地址**: `GET /api/admin/message/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态：0-待回复，1-已回复 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 9.2 标记留言已读
**接口地址**: `POST /api/admin/message/read`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 留言ID |

#### 9.3 回复留言
**接口地址**: `POST /api/admin/message/reply`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 留言ID |
| reply | string | 是 | 回复内容 |

#### 9.4 删除留言
**接口地址**: `POST /api/admin/message/delete`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 留言ID |

---

## 三、小程序用户接口

### 1. 用户登录

**接口地址**: `POST /api/user/login`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| code | string | 是 | 微信登录code |
| wechat | string | 否 | 微信号 |

**响应示例**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "wechat": "user_wechat_id",
    "expires_in": 604800
  }
}
```

---

### 2. 产品相关

#### 2.1 获取产品分类（树形）
**接口地址**: `GET /api/product/category`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "不锈钢板",
      "icon": "/images/category/icon1.png",
      "children": [
        {
          "id": 11,
          "name": "304不锈钢板",
          "icon": null,
          "children": []
        }
      ]
    }
  ]
}
```

#### 2.2 获取产品列表
**接口地址**: `GET /api/product/list`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category_id | int | 否 | 分类ID |
| material | string | 否 | 材质筛选 |
| surface | string | 否 | 表面状态筛选 |
| stock_status | string | 否 | 库存状态：现货/期货 |
| keyword | string | 否 | 关键词搜索 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页数量，默认10 |

#### 2.3 获取产品详情
**接口地址**: `GET /api/product/detail`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 产品ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "304不锈钢板",
    "material": "304",
    "specification": "2.0×1219×2438",
    "standard": "GB/T 3280",
    "surface": "2B",
    "tolerance": "±0.02mm",
    "stock_status": "现货",
    "price_type": "参考价",
    "price": 15000.00,
    "description": "产品描述...",
    "images": ["/images/product/1.jpg", "/images/product/2.jpg"],
    "documents": [
      {"name": "质保书", "url": "...", "icon": "certificate"}
    ],
    "application_scenarios": ["建筑装饰", "厨房设备"],
    "technical_params": [
      {"key": "密度", "value": "7.93g/cm³"}
    ]
  }
}
```

---

### 3. 库存相关

#### 3.1 获取库存列表
**接口地址**: `GET /api/stock/list`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| material | string | 否 | 材质筛选 |
| warehouse | string | 否 | 仓库筛选 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

### 4. 询价单相关

#### 4.1 提交询价单
**接口地址**: `POST /api/inquiry/submit`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 否 | 产品ID |
| product_name | string | 是 | 产品名称 |
| material | string | 是 | 材质 |
| specification | string | 是 | 规格 |
| quantity | decimal | 是 | 数量 |
| delivery_address | string | 是 | 交货地址 |
| contact_name | string | 是 | 联系人姓名 |
| contact_phone | string | 是 | 联系人电话 |
| company_name | string | 否 | 公司名称 |
| remark | string | 否 | 备注 |

#### 4.2 获取我的询价单列表
**接口地址**: `GET /api/inquiry/my-list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | int | 否 | 状态筛选 |
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 4.3 支付询价单（模拟）
**接口地址**: `POST /api/inquiry/pay`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | int | 是 | 询价单ID |

**说明**: 此接口模拟支付，将询价单状态改为"已关闭"

---

### 5. 加工订单相关

#### 5.1 提交加工订单
**接口地址**: `POST /api/process/submit`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_name | string | 是 | 产品名称 |
| material | string | 是 | 材质 |
| specification | string | 是 | 规格 |
| process_type | string | 是 | 加工类型 |
| quantity | decimal | 是 | 数量 |
| requirements | string | 是 | 加工要求 |
| delivery_address | string | 是 | 交货地址 |
| contact_name | string | 是 | 联系人姓名 |
| contact_phone | string | 是 | 联系人电话 |
| company_name | string | 否 | 公司名称 |
| drawing_file | string | 否 | 图纸文件路径 |

#### 5.2 获取我的加工订单列表
**接口地址**: `GET /api/process/my-list`

**请求头**: Authorization: Bearer {token}

**请求参数**: 同询价单列表

---

### 6. 收藏相关

#### 6.1 添加收藏
**接口地址**: `POST /api/favorite/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |

#### 6.2 取消收藏
**接口地址**: `POST /api/favorite/remove`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |

#### 6.3 获取收藏列表
**接口地址**: `GET /api/favorite/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

#### 6.4 检查是否已收藏
**接口地址**: `GET /api/favorite/check`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "isFavorite": true
  }
}
```

---

### 7. 浏览历史相关

#### 7.1 添加浏览历史
**接口地址**: `POST /api/history/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| product_id | int | 是 | 产品ID |
| product_name | string | 是 | 产品名称 |
| product_image | string | 否 | 产品图片 |

#### 7.2 获取浏览历史列表
**接口地址**: `GET /api/history/list`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | int | 否 | 页码 |
| page_size | int | 否 | 每页数量 |

---

### 8. 地址相关

#### 8.1 获取地址列表
**接口地址**: `GET /api/address/list`

**请求头**: Authorization: Bearer {token}

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "张三",
      "phone": "13800138000",
      "province": "江苏省",
      "city": "无锡市",
      "district": "新吴区",
      "detail": "不锈钢市场A区88号",
      "is_default": 1
    }
  ]
}
```

#### 8.2 获取默认地址
**接口地址**: `GET /api/address/default`

**请求头**: Authorization: Bearer {token}

#### 8.3 添加地址
**接口地址**: `POST /api/address/add`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 收货人姓名 |
| phone | string | 是 | 手机号 |
| province | string | 是 | 省 |
| city | string | 是 | 市 |
| district | string | 是 | 区县 |
| detail | string | 是 | 详细地址 |
| is_default | int | 否 | 是否默认：0-否，1-是 |

#### 8.4 更新地址
**接口地址**: `POST /api/address/update/:id`

**请求头**: Authorization: Bearer {token}

**请求参数**: 同添加地址

#### 8.5 删除地址
**接口地址**: `POST /api/address/delete/:id`

**请求头**: Authorization: Bearer {token}

#### 8.6 设置默认地址
**接口地址**: `POST /api/address/set-default/:id`

**请求头**: Authorization: Bearer {token}

---

### 9. 留言相关

#### 9.1 提交留言
**接口地址**: `POST /api/message/submit`

**请求头**: Authorization: Bearer {token}

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | string | 是 | 留言人姓名 |
| phone | string | 是 | 联系电话 |
| content | string | 是 | 留言内容 |

---

### 10. 其他接口

#### 10.1 获取轮播图列表
**接口地址**: `GET /api/banner/list`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "title": "首页轮播1",
      "image_url": "/images/banner/1.jpg",
      "link_type": "product",
      "link_value": "1"
    }
  ]
}
```

#### 10.2 获取联系信息
**接口地址**: `GET /api/contact/info`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "company": "亿诚不锈钢特种材料有限公司",
    "phone": "0510-88888888",
    "mobile": "13800138000",
    "address": "江苏省无锡市新吴区不锈钢市场A区88号",
    "work_time": "周一至周六 8:00-18:00",
    "latitude": 31.5,
    "longitude": 120.3
  }
}
```

---

## 四、接口汇总表

### 后台管理接口

| 序号 | 接口路径 | 请求方式 | 说明 |
|------|----------|----------|------|
| 1 | /api/admin/login | POST | 管理员登录 |
| 2 | /api/admin/category/list | GET | 获取分类列表 |
| 3 | /api/admin/category/add | POST | 添加分类 |
| 4 | /api/admin/category/update | POST | 更新分类 |
| 5 | /api/admin/category/delete | POST | 删除分类 |
| 6 | /api/admin/category/status | POST | 更新分类状态 |
| 7 | /api/admin/product/list | GET | 获取产品列表 |
| 8 | /api/admin/product/detail | GET | 获取产品详情 |
| 9 | /api/admin/product/add | POST | 添加产品 |
| 10 | /api/admin/product/update | POST | 更新产品 |
| 11 | /api/admin/product/delete | POST | 删除产品 |
| 12 | /api/admin/product/status | POST | 更新产品状态 |
| 13 | /api/admin/stock/list | GET | 获取库存列表 |
| 14 | /api/admin/stock/detail | GET | 获取库存详情 |
| 15 | /api/admin/stock/add | POST | 添加库存 |
| 16 | /api/admin/stock/update | POST | 更新库存 |
| 17 | /api/admin/stock/delete | POST | 删除库存 |
| 18 | /api/admin/inquiry/list | GET | 获取询价单列表 |
| 19 | /api/admin/inquiry/detail | GET | 获取询价单详情 |
| 20 | /api/admin/inquiry/status | POST | 更新询价单状态 |
| 21 | /api/admin/process/list | GET | 获取加工订单列表 |
| 22 | /api/admin/process/detail | GET | 获取加工订单详情 |
| 23 | /api/admin/process/status | POST | 更新加工订单状态 |
| 24 | /api/admin/user/list | GET | 获取用户列表 |
| 25 | /api/admin/user/status | POST | 更新用户状态 |
| 26 | /api/admin/banner/list | GET | 获取轮播图列表 |
| 27 | /api/admin/banner/add | POST | 添加轮播图 |
| 28 | /api/admin/banner/update | POST | 更新轮播图 |
| 29 | /api/admin/banner/delete | POST | 删除轮播图 |
| 30 | /api/admin/banner/status | POST | 更新轮播图状态 |
| 31 | /api/admin/message/list | GET | 获取留言列表 |
| 32 | /api/admin/message/read | POST | 标记留言已读 |
| 33 | /api/admin/message/reply | POST | 回复留言 |
| 34 | /api/admin/message/delete | POST | 删除留言 |

### 小程序用户接口

| 序号 | 接口路径 | 请求方式 | 说明 |
|------|----------|----------|------|
| 1 | /api/user/login | POST | 用户登录 |
| 2 | /api/product/category | GET | 获取产品分类 |
| 3 | /api/product/list | GET | 获取产品列表 |
| 4 | /api/product/detail | GET | 获取产品详情 |
| 5 | /api/stock/list | GET | 获取库存列表 |
| 6 | /api/inquiry/submit | POST | 提交询价单 |
| 7 | /api/inquiry/my-list | GET | 获取我的询价单 |
| 8 | /api/inquiry/pay | POST | 支付询价单 |
| 9 | /api/process/submit | POST | 提交加工订单 |
| 10 | /api/process/my-list | GET | 获取我的加工订单 |
| 11 | /api/favorite/add | POST | 添加收藏 |
| 12 | /api/favorite/remove | POST | 取消收藏 |
| 13 | /api/favorite/list | GET | 获取收藏列表 |
| 14 | /api/favorite/check | GET | 检查是否已收藏 |
| 15 | /api/history/add | POST | 添加浏览历史 |
| 16 | /api/history/list | GET | 获取浏览历史 |
| 17 | /api/address/list | GET | 获取地址列表 |
| 18 | /api/address/default | GET | 获取默认地址 |
| 19 | /api/address/add | POST | 添加地址 |
| 20 | /api/address/update/:id | POST | 更新地址 |
| 21 | /api/address/delete/:id | POST | 删除地址 |
| 22 | /api/address/set-default/:id | POST | 设置默认地址 |
| 23 | /api/message/submit | POST | 提交留言 |
| 24 | /api/banner/list | GET | 获取轮播图列表 |
| 25 | /api/contact/info | GET | 获取联系信息 |
| 26 | /api/upload | POST | 图片上传 |

---

## 五、错误处理

### 常见错误码

| 错误码 | 错误信息 | 说明 |
|--------|----------|------|
| 400 | 请求参数错误 | 检查请求参数是否完整正确 |
| 401 | 未登录 | 需要登录后访问 |
| 401 | 登录已过期 | Token已过期，需要重新登录 |
| 403 | 无权限访问 | 当前用户无权限执行此操作 |
| 404 | 资源不存在 | 请求的数据不存在 |
| 500 | 服务器内部错误 | 服务器发生错误，请联系管理员 |

### 错误响应示例

```json
{
  "code": 401,
  "message": "请先登录",
  "data": null
}
```

---

**文档版本**: 1.0  
**更新日期**: 2025-01-15  
**作者**: 亿诚不锈钢技术团队
