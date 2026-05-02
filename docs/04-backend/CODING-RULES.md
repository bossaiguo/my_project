# CODING-RULES.md — 后端编码规则

> 通用规则。不绑定任何具体项目。后端使用 go-zero 框架。

## 三层铁律

go-zero 强制了严格的 3 层架构。这条铁律是 go-zero 项目质量的基石：

```
Handler（HTTP 层）
  → 解析请求参数
  → 调用 Logic
  → 返回 HTTP 响应
  禁止：包含任何业务逻辑

Logic（业务层）
  → 校验业务规则
  → 调用 Model / RPC
  → 返回处理结果
  禁止：访问 HTTP 对象（w, r, ctx 来自 http package）

Model（数据层）
  → 执行 SQL 查询
  → 返回数据结构
  禁止：包含业务判断逻辑
```

### 违规示例

```go
// ❌ Handler 中包含业务逻辑
func GetUserHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        // handler 不应该做：校验用户是否存在
        user, _ := svcCtx.UserModel.FindOne(r.Context(), id)
        if user == nil {
            httpx.Error(w, errors.New("not found"))
            return
        }
        // handler 不应该做：判断用户状态
        if user.Status != 1 {
            httpx.Error(w, errors.New("user disabled"))
            return
        }
        httpx.OkJson(w, user)
    }
}
```

```go
// ✓ Handler 只做 HTTP 层面的事
func GetUserHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        var req types.GetUserReq
        if err := httpx.Parse(r, &req); err != nil {
            httpx.ErrorCtx(r.Context(), w, err)
            return
        }
        l := logic.NewGetUserLogic(r.Context(), svcCtx)
        resp, err := l.GetUser(&req)
        if err != nil {
            httpx.ErrorCtx(r.Context(), w, err)
        } else {
            httpx.OkJsonCtx(r.Context(), w, resp)
        }
    }
}
```

---

## Logic 层编码规则

### Logic 结构

```go
type DoSomethingLogic struct {
    ctx    context.Context
    svcCtx *svc.ServiceContext
    logx.Logger
}

func NewDoSomethingLogic(ctx context.Context, svcCtx *svc.ServiceContext) *DoSomethingLogic {
    return &DoSomethingLogic{
        ctx:    ctx,
        svcCtx: svcCtx,
        Logger: logx.WithContext(ctx),
    }
}

func (l *DoSomethingLogic) DoSomething(req *types.XxxReq) (*types.XxxResp, error) {
    // 1. 参数校验
    // 2. 调用 model
    // 3. 数据转换
    // 4. 返回结果
}
```

### 参数校验

校验放在 Logic 层（不是 Handler），原因：Logic 可能被 RPC 或其他入口复用，校验不能依赖 HTTP 层。

```go
func (l *CreateUserLogic) CreateUser(req *types.CreateUserReq) (*types.CreateUserResp, error) {
    // 必填校验
    if req.Username == "" {
        return nil, errors.NewCodeError(errors.ErrParamInvalid, "username is required")
    }
    // 格式校验
    if len(req.Username) < 2 || len(req.Username) > 32 {
        return nil, errors.NewCodeError(errors.ErrParamInvalid, "username must be 2-32 characters")
    }
    // 业务校验（需要查数据库的放后面）
    existing, _ := l.svcCtx.UserModel.FindByUsername(l.ctx, req.Username)
    if existing != nil {
        return nil, errors.NewCodeError(errors.ErrUserExists, "username already exists")
    }
    // ... 继续业务逻辑
}
```

### 错误处理

```go
// 永远返回 *CodeError，不 panic
// 错误码定义在独立的 errors 包中

func (l *GetUserLogic) GetUser(req *types.GetUserReq) (*types.GetUserResp, error) {
    user, err := l.svcCtx.UserModel.FindOne(l.ctx, req.Id)
    if err != nil {
        if err == model.ErrNotFound {
            return nil, errors.ErrUserNotFound
        }
        l.Logger.Errorf("find user failed: %v", err)
        return nil, errors.ErrInternal
    }
    return &types.GetUserResp{
        Data: types.UserInfo{
            Id:       user.Id,
            Username: user.Username,
        },
    }, nil
}
```

### 日志

```go
// 用结构化日志，带上请求上下文
l.Logger.Infof("user login success, userId=%d", user.Id)

// 错误日志带足够信息
l.Logger.Errorf("create order failed, userId=%d, amount=%d, err=%v", userId, amount, err)
```

### 事务

```go
func (l *CreateOrderLogic) CreateOrder(req *types.CreateOrderReq) (*types.CreateOrderResp, error) {
    // 使用 model 提供的事务方法
    err := l.svcCtx.OrderModel.Trans(l.ctx, func(ctx context.Context, session sqlx.Session) error {
        // 扣库存
        if err := l.svcCtx.ProductModel.DecrStock(ctx, session, req.ProductId, req.Quantity); err != nil {
            return err
        }
        // 创建订单
        if _, err := l.svcCtx.OrderModel.InsertWithSession(ctx, session, order); err != nil {
            return err
        }
        return nil
    })
    if err != nil {
        return nil, err
    }
    return &types.CreateOrderResp{}, nil
}
```

---

## 命名约定

### 文件命名

```
handler/user_handler.go        # Handler
logic/user_login_logic.go      # Logic（按功能拆，不只写在一个文件里）
svc/service_context.go         # ServiceContext
config/config.go               # 配置结构体
middleware/auth_middleware.go   # 中间件
model/usermodel.go             # 自定义 model 方法
model/usermodel_gen.go         # 自动生成（不要手动修改）
```

### 变量命名

```go
// ServiceContext 的 model 字段
type ServiceContext struct {
    UserModel    model.UserModel     // 首字母大写
    OrderModel   model.OrderModel
}

// Logic 中用 l 作为 receiver
func (l *GetUserLogic) GetUser(req *types.GetUserReq) {}

// 错误变量
var (
    ErrUserNotFound = NewCodeError(20001, "user not found")
    ErrUserExists   = NewCodeError(20002, "username already exists")
)
```

---

## 禁止事项

| 禁止 | 原因 |
|------|------|
| Handler 中写业务逻辑 | 违反三层铁律，无法复用 |
| Logic 中直接操作 `http.ResponseWriter` | Logic 与 HTTP 解耦 |
| 直接拼接 SQL 字符串 | 用参数化查询或 model 方法 |
| panic 替代 error 返回 | go-zero 有 recover 中间件，但不应依赖 |
| 在 model_gen.go 中写代码 | 下次 goctl 会覆盖 |
| 硬编码魔法数字 | 定义为常量 |
| 忽略 error 返回值 | 每个 error 必须处理或显式忽略（`_ = ...`） |

---

## 后台编码自检清单

每次完成 Logic 实现后：

```
[ ] Handler 只做 Parse → 调 Logic → 写 Response
[ ] Logic 中没有 net/http 相关 import
[ ] 所有参数校验在 Logic 层完成
[ ] 错误返回使用 *CodeError（有 int 错误码 + 人类可读消息）
[ ] 错误日志包含 context 信息（userId、requestId 等）
[ ] 不需要密码/密钥等敏感信息出现在日志中
[ ] Model 层调用通过 ServiceContext 注入（不直接 new）
[ ] 没有手动拼接 SQL 字符串
[ ] 事务操作使用 Trans 方法
[ ] 新增 .api 类型后运行了 goctl 重新生成
```
