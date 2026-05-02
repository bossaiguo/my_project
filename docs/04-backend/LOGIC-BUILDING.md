# LOGIC-BUILDING.md — Logic 搭建规范

> 通用规则。不绑定任何具体项目。后端使用 go-zero 框架。

## 核心原则

**Logic 是装配，不是发明。**

这是前端 PAGE-BUILDING.md 的镜像原则。前端页面组装 Section 和 Component，后端 Logic 组装 Model 调用和校验规则。Logic 不创造新的抽象，只是把已有的模型和规则组合成一个可用的业务流程。

---

## Logic 的解剖结构

一个 Logic 函数的标准骨架：

```go
func (l *DoSomethingLogic) DoSomething(req *types.XxxReq) (*types.XxxResp, error) {
    // Phase 1: 参数校验（快速失败）
    //    - 必填项检查
    //    - 格式检查
    //    - 范围检查

    // Phase 2: 数据查询（读 model）
    //    - 检查依赖资源是否存在
    //    - 检查业务规则

    // Phase 3: 核心操作（写 model / 调 RPC）
    //    - 创建/更新/删除
    //    - 事务包裹（如果需要）

    // Phase 4: 响应组装
    //    - Model 对象 → Response 类型
    //    - 返回
}
```

### 完整示例

```go
func (l *CreateOrderLogic) CreateOrder(req *types.CreateOrderReq) (*types.CreateOrderResp, error) {
    // Phase 1: 参数校验
    if req.ProductId == 0 {
        return nil, errors.ErrParamRequired("product_id")
    }
    if req.Quantity <= 0 || req.Quantity > 100 {
        return nil, errors.ErrParamInvalid("quantity must be 1-100")
    }

    // Phase 2: 数据查询
    product, err := l.svcCtx.ProductModel.FindOne(l.ctx, req.ProductId)
    if err != nil {
        if err == model.ErrNotFound {
            return nil, errors.ErrProductNotFound
        }
        l.Logger.Errorf("find product failed: %v", err)
        return nil, errors.ErrInternal
    }
    if product.Stock < req.Quantity {
        return nil, errors.NewCodeError(40001, "insufficient stock")
    }

    // Phase 3: 核心操作（事务）
    order := &model.Order{
        UserId:    userId,
        ProductId: req.ProductId,
        Quantity:  req.Quantity,
        Amount:    product.Price * int64(req.Quantity),
        Status:    1, // pending
    }
    err = l.svcCtx.OrderModel.Trans(l.ctx, func(ctx context.Context, session sqlx.Session) error {
        if err := l.svcCtx.ProductModel.DecrStock(ctx, session, req.ProductId, req.Quantity); err != nil {
            return err
        }
        if _, err := l.svcCtx.OrderModel.InsertWithSession(ctx, session, order); err != nil {
            return err
        }
        return nil
    })
    if err != nil {
        l.Logger.Errorf("create order failed: %v", err)
        return nil, errors.ErrInternal
    }

    // Phase 4: 响应组装
    return &types.CreateOrderResp{
        Data: types.OrderInfo{
            Id:     order.Id,
            Amount: order.Amount,
            Status: types.OrderStatusPending,
        },
    }, nil
}
```

---

## 常见模式

### 列表查询

```go
func (l *ListUsersLogic) ListUsers(req *types.ListUsersReq) (*types.ListUsersResp, error) {
    // 默认值
    if req.Page <= 0 {
        req.Page = 1
    }
    if req.PageSize <= 0 || req.PageSize > 100 {
        req.PageSize = 20
    }

    total, users, err := l.svcCtx.UserModel.FindAll(l.ctx, req.Page, req.PageSize)
    if err != nil {
        l.Logger.Errorf("list users failed: %v", err)
        return nil, errors.ErrInternal
    }

    items := make([]types.UserInfo, 0, len(users))
    for _, u := range users {
        items = append(items, types.UserInfo{
            Id:       u.Id,
            Username: u.Username,
        })
    }

    return &types.ListUsersResp{
        Data: types.ListUsersData{
            Total: total,
            Items: items,
        },
    }, nil
}
```

### 缓存策略

go-zero model 用 `-c` 参数生成时自带了缓存。Logic 层不需要关心缓存——只调 model 方法。

```go
// Logic 只调 model，缓存由 model 层自动处理
user, err := l.svcCtx.UserModel.FindOne(l.ctx, req.Id)
```

如果需要手动缓存（非 model 场景）：

```go
// 读缓存
cacheKey := fmt.Sprintf("stats:daily:%s", date)
if val, err := l.svcCtx.Cache.Get(l.ctx, cacheKey); err == nil {
    // 命中
}

// 写缓存
l.svcCtx.Cache.Set(l.ctx, cacheKey, result, time.Hour)
```

---

## 两击法则（后端版）

同一段数据访问逻辑：

- **第一次出现**：直接在 Logic 里写 SQL/model 调用
- **第二次出现**（在另一个 Logic 中）：**提取到 Model 层**，作为自定义方法

```go
// 第一次：在 user_login_logic.go 中
user, err := l.svcCtx.UserModel.FindOne(l.ctx, id)

// 第二次：另一个 logic 也需要同样逻辑
// → 提取到 model/usermodel.go
func (m *defaultUserModel) FindActiveUser(ctx context.Context, id int64) (*User, error) {
    // 封装了 "查用户 + 检查状态" 的逻辑
}
```

---

## Logic 文件拆分

### 什么时候拆分

一个 `.api` 的 service 下的 handler 超过 5 个时，logic 应该拆分为多个文件：

```
logic/
  user_login_logic.go
  user_register_logic.go
  user_profile_logic.go    # GetUser + UpdateUser
  user_list_logic.go
```

### 什么时候不拆分

- 只有 2-3 个 handler → 一个 `user_logic.go` 全包
- 文件超过 300 行 → 应该拆分

---

## 测试 Logic

```go
func TestGetUserLogic(t *testing.T) {
    // 构造 mock ServiceContext
    c := config.Config{}
    svcCtx := svc.NewServiceContext(c)
    // 注入 mock model（需要 model 接口支持 mock）

    logic := NewGetUserLogic(context.Background(), svcCtx)
    resp, err := logic.GetUser(&types.GetUserReq{Id: 1})

    assert.NoError(t, err)
    assert.NotNil(t, resp)
    assert.Equal(t, int64(1), resp.Data.Id)
}
```

---

## Logic 检查清单

```
[ ] Logic 函数有清晰的 4 阶段（校验→查询→操作→返回）
[ ] 参数校验在 Phase 1 完成，错误立即返回
[ ] 不直接操作 http.ResponseWriter
[ ] Model/错误通过 ServiceContext 注入
[ ] 事务操作有清晰的边界（不要跨多个请求持有事务）
[ ] 错误日志包含足够的上下文信息
[ ] 同名数据访问逻辑在第二次出现时提取到 Model 层
[ ] 文件超过 300 行时已拆分
```
