# API-DESIGN.md — API 设计规范

> 通用规则。不绑定任何具体项目。后端固定使用 go-zero 框架。

## 核心原则：Contract First

**API 契约（.api 文件）是前后端之间唯一的法律文件。**

前端不猜测后端返回什么字段，后端不猜测前端需要什么数据。双方都引用同一份 `.api` 文件生成的类型。这是全栈项目里最重要的"单一事实源"——比 Token 体系更高一层。

### 契约优先的开发顺序

```
1. 写 .api 文件（定义 endpoint、request、response）
2. 前端和后端各自引用生成的类型
3. 后端实现 logic（用 mock 验证契约）
4. 前端接上真实 API
```

任何 API 变更必须先改 `.api` 文件，再重新生成类型，最后改实现代码。不允许"先在代码里改，再回头补 .api"。

---

## .api 文件结构规范

### 基本骨架

```api
info(
  title: "<service-name>"
  desc:  "<一句话描述>"
  version: "1.0"
  author: "<author>"
)

// 类型定义
type (
  // Request types — 以 Req 结尾
  // Response types — 以 Resp 结尾
  // 共享类型 — 直接用业务名称
)

// 服务定义
@server(
  prefix: /api/v1
  group:  <group-name>
)
service <service-name>-api {
  // 路由定义
}
```

### 文件组织

- 每个 service 一个 `.api` 文件，放在 `backend/api/` 下
- 文件名用 kebab-case：`user.api`、`order.api`、`product.api`
- 共享类型跨文件引用用 `import` 指令

---

## 类型命名规范

### Request 类型

```
<动作><资源>Req

CreateUserReq    新增用户
UpdateUserReq    更新用户
GetUserReq       查询单个用户
ListUsersReq     查询用户列表
DeleteUserReq    删除用户
LoginReq         登录
RegisterReq      注册
```

### Response 类型

```
<动作><资源>Resp

CreateUserResp
GetUserResp
ListUsersResp
LoginResp
```

### Response 标准包裹

所有 Response 必须包含三个字段：

```api
type BaseResp {
  Code    int    `json:"code"`     // 0 = 成功
  Message string `json:"message"`  // 错误时返回人类可读信息
}

type GetUserResp {
  Code    int      `json:"code"`
  Message string   `json:"message"`
  Data    UserInfo `json:"data"`   // 实际数据包裹在 data 中
}
```

### 列表 Response

```api
type ListUsersData {
  Total int64      `json:"total"`
  Items []UserInfo `json:"items"`
}

type ListUsersResp {
  Code    int           `json:"code"`
  Message string        `json:"message"`
  Data    ListUsersData `json:"data"`
}
```

### 分页 Request

```api
type ListUsersReq {
  Page     int `json:"page,default=1"`
  PageSize int `json:"pageSize,default=20,range=[1:100]"`
}
```

---

## 路由命名规范

### HTTP 方法约定

| 操作 | 方法 | 示例 |
|------|------|------|
| 查询单个 | GET | `get /user/:id` |
| 查询列表 | GET | `get /users` |
| 创建 | POST | `post /user` |
| 更新 | PUT | `put /user/:id` |
| 部分更新 | PATCH | `patch /user/:id` |
| 删除 | DELETE | `delete /user/:id` |
| 动作 | POST | `post /user/login` |

### URL 路径规范

```
/api/v1/<resource>[/<id>][/<action>]

/api/v1/user/1           — 单个资源
/api/v1/users            — 资源列表
/api/v1/user/login       — 资源上的动作
/api/v1/user/1/orders    — 子资源
```

- 资源名用小写复数：`users` 不是 `User` 或 `getUsers`
- 多个单词用连字符：`/order-items` 不是 `/orderItems`
- 版本号在 URL 中：`/api/v1/`、`/api/v2/`

### go-zero 路由声明

```api
@server(
  prefix: /api/v1
  group:  user
)
service my-app-api {
  @handler GetUser
  get /user/:id (GetUserReq) returns (GetUserResp)

  @handler ListUsers
  get /users (ListUsersReq) returns (ListUsersResp)

  @handler CreateUser
  post /user (CreateUserReq) returns (CreateUserResp)

  @handler UpdateUser
  put /user/:id (UpdateUserReq) returns (UpdateUserResp)

  @handler DeleteUser
  delete /user/:id returns (BaseResp)
}
```

规则：
- `@handler` 名用 PascalCase，与 Go handler 函数名一致
- `prefix` 对整个 group 生效
- `group` 控制 handler 文件分组生成

---

## 错误码体系

### 分层编码

```
00000           成功
1xxxx           认证/授权
  10001         未登录
  10002         token 过期
  10003         权限不足
2xxxx           用户相关
  20001         用户不存在
  20002         用户名已存在
  20003         密码错误
3xxxx           资源/数据
  30001         资源不存在
  30002         资源已存在（冲突）
  30003         资源已删除
4xxxx           参数校验
  40001         必填参数缺失
  40002         参数格式错误
  40003         参数值不在允许范围
5xxxx           服务端
  50001         数据库错误
  50002         外部服务调用失败
  50003         未知内部错误
```

### 错误码使用规则

1. **一个错误码只表达一种错误** —— 不允许"大概这个码"的模糊复用
2. **错误消息面向前端开发者** —— 写清楚"哪个字段、期望什么、收到了什么"
3. **生产环境不暴露内部错误细节** —— 5xxxx 的错误消息只写 "Internal error"，详细日志写到后端日志系统

```go
// 好的错误消息
"username is required"
"page_size must be between 1 and 100, got 200"

// 差的错误消息
"error"
"invalid"
"something went wrong"
```

---

## 认证与授权

### JWT 认证（go-zero 内置）

```api
@server(
  jwt: Auth          // 启用 JWT，密钥在 etc/*.yaml 的 Auth.AccessSecret 中配置
  prefix: /api/v1
)
service my-app-api {
  // 这组路由需要登录
}
```

### 不需要认证的路由

```api
@server(
  prefix: /api/v1
)
service my-app-api {
  @handler Login
  post /user/login (LoginReq) returns (LoginResp)

  @handler Register
  post /user/register (RegisterReq) returns (RegisterResp)
}
```

### 中间件链

```api
@server(
  prefix: /api/v1
  middleware: AuthMiddleware, RateLimitMiddleware
)
service my-app-api { }
```

中间件按声明顺序执行。

---

## 常见模式

### 软删除

```api
// 不在返回中包含已删除的资源 — 由后端 logic 层过滤
type UserInfo {
  // 不返回 deleted_at，前端不需要关心
}
```

### ID 类型

```api
// go-zero 中 int64 足够大，不需要 string ID
type UserInfo {
  Id int64 `json:"id"`
}
```

对应 TypeScript 类型为 `number`（JS number 可安全表示 ±2^53 以内的整数，int64 的值域通常在此范围内）。

### 时间格式

```api
type UserInfo {
  CreatedAt int64 `json:"created_at"`   // Unix timestamp（秒），前后端都方便
  UpdatedAt int64 `json:"updated_at"`
}
```

---

## .api 文件的检查清单

每次编写或修改 .api 文件后检查：

```
[ ] 所有 Req 类型名以 Req 结尾，Resp 类型名以 Resp 结尾
[ ] 所有 Resp 包含 Code / Message / Data（BaseResp 模式）
[ ] 列表接口有分页参数（Page / PageSize）
[ ] 错误码不与已有关键字冲突
[ ] HTTP 方法匹配操作语义（GET=读，POST=写/动作，PUT=全量更新，DELETE=删）
[ ] URL 用小写复数 + 连字符
[ ] 敏感字段（密码、token）不出现在 Response 类型中
[ ] 所有字段有 json tag
[ ] @handler 名是合法的 Go 函数名
```
