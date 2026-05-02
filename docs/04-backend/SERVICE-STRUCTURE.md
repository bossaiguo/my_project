# SERVICE-STRUCTURE.md — 服务搭建规范

> 通用规则。不绑定任何具体项目。后端使用 go-zero 框架。

## 单服务目录结构

```
backend/
├── api/                          # HTTP API 层
│   ├── user.api                  # API 定义文件（单一事实源）
│   ├── etc/
│   │   └── user-api.yaml         # 服务配置（YAML）
│   ├── internal/
│   │   ├── config/
│   │   │   └── config.go         # 配置结构体（映射 YAML）
│   │   ├── handler/
│   │   │   └── routes.go         # 路由注册（goctl 生成）
│   │   ├── logic/
│   │   │   └── user_logic.go     # 业务逻辑（你在这里写代码）
│   │   ├── middleware/
│   │   │   └── auth_middleware.go # 自定义中间件
│   │   ├── svc/
│   │   │   └── service_context.go # 依赖注入容器
│   │   └── types/
│   │       └── types.go          # Req/Resp 类型（goctl 生成）
│   └── user.go                   # main 入口（goctl 生成）
├── model/                        # 数据访问层
│   ├── usermodel.go              # 自定义查询（你在这里扩展）
│   ├── usermodel_gen.go          # 自动生成的基础 CRUD
│   └── vars.go                   # 常量
├── migrations/                   # SQL DDL 迁移文件
│   └── 001_create_users.sql
├── go.mod
└── go.sum
```

## 创建新服务的步骤

### Step 1: 写 .api 文件

```bash
mkdir -p backend/api
# 创建 backend/api/user.api，定义 types 和 service
```

### Step 2: 生成代码

```bash
cd backend
goctl api go -api api/user.api -dir .
```

生成物说明：

| 文件 | 是否可手动修改 | 说明 |
|------|---------------|------|
| `types/types.go` | 否 | 每次 goctl 覆盖 |
| `handler/routes.go` | 否 | 每次 goctl 覆盖 |
| `handler/*handler.go` | 否 | 每次 goctl 覆盖 |
| `logic/*logic.go` | **是** | 首次生成骨架，后续不改结构 |
| `svc/service_context.go` | **是** | 手动注入依赖 |
| `config/config.go` | **是** | 手动添加配置字段 |
| `etc/*.yaml` | **是** | 手动填写环境配置 |

### Step 3: 创建 model

```bash
# 先写好 migrations/xxx.sql
goctl model mysql ddl -src migrations/001_create_users.sql -dir model -c
```

### Step 4: 实现 logic

在 `logic/user_logic.go` 中编写业务逻辑。

### Step 5: 注册依赖

在 `svc/service_context.go` 中注入 model：

```go
type ServiceContext struct {
    Config    config.Config
    UserModel model.UserModel
}

func NewServiceContext(c config.Config) *ServiceContext {
    conn := sqlx.NewMysql(c.Mysql.DataSource)
    return &ServiceContext{
        Config:    c,
        UserModel: model.NewUserModel(conn, c.Cache),
    }
}
```

---

## 配置管理

### YAML 配置文件

```yaml
# backend/api/etc/user-api.yaml
Name: user-api
Host: 0.0.0.0
Port: 8888

# JWT
Auth:
  AccessSecret: "your-jwt-secret-key"
  AccessExpire: 86400

# MySQL
Mysql:
  DataSource: "root:password@tcp(127.0.0.1:3306)/mydb?charset=utf8mb4&parseTime=True&loc=Local"

# Redis（如果 model 用了 -c 缓存）
Cache:
  - Host: 127.0.0.1:6379
    Pass: ""
    Type: node

# 日志
Log:
  ServiceName: user-api
  Mode: file
  Path: logs
  Level: info
  Encoding: json
```

### 多环境

```
etc/user-api.yaml              # 默认（开发环境）
etc/user-api-staging.yaml      # 预发布
etc/user-api-production.yaml   # 生产
```

启动时指定配置文件：

```bash
go run user.go -f etc/user-api-production.yaml
```

---

## 多服务拆分判定

### 什么时候拆

满足以下**至少两条**时考虑拆分为独立服务：

1. 该模块有独立的数据集（独立的数据库或 schema）
2. 该模块有完全不同的访问频率和伸缩需求（如"用户服务"和"统计服务"）
3. 该模块由不同的 go.mod 管理（独立部署单元）

### 什么时候不拆

- 只有 1-2 个开发者 → 保持单体 `api/`，避免过早分布式复杂度
- 数据强一致需求 → 拆分会引入分布式事务问题
- 模块间有大量联合查询 → 拆分后查询性能下降

### 多服务目录结构（未来扩展）

```
backend/
├── api/                    # HTTP 网关（BFF 层）
│   ├── gateway.api
│   └── ...
├── services/               # 后端微服务（gRPC）
│   ├── user/
│   │   ├── rpc/
│   │   └── model/
│   └── order/
│       ├── rpc/
│       └── model/
└── pkg/                    # 共享包
    ├── errors/             # 公共错误码
    └── middleware/         # 公共中间件
```

**对于独立开发者：初期全部放在一个 `api/` 下，不要拆。** 等服务超过 3 个、代码超过 1 万行，再评估是否需要拆分。

---

## 中间件注册

### 内置中间件

go-zero 内置的中间件通过在 `servicecontext.go` 中注册：

```go
server := rest.MustNewServer(c.RestConf,
    rest.WithCors(),
    rest.WithRecover(),
)
```

### 自定义中间件

定义：

```go
// backend/api/internal/middleware/auth_middleware.go
package middleware

import "net/http"

type AuthMiddleware struct{}

func NewAuthMiddleware() *AuthMiddleware {
    return &AuthMiddleware{}
}

func (m *AuthMiddleware) Handle(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        // 前置处理：校验 token
        token := r.Header.Get("Authorization")
        if token == "" {
            http.Error(w, "unauthorized", http.StatusUnauthorized)
            return
        }
        // 继续
        next(w, r)
    }
}
```

注册：

```go
// svc/service_context.go
type ServiceContext struct {
    Config         config.Config
    AuthMiddleware rest.Middleware
}

func NewServiceContext(c config.Config) *ServiceContext {
    return &ServiceContext{
        Config:         c,
        AuthMiddleware: middleware.NewAuthMiddleware().Handle,
    }
}
```

在 `.api` 文件中引用：

```api
@server(
  middleware: AuthMiddleware
)
```

---

## 检查清单

```
[ ] .api 文件是唯一的 API 定义来源
[ ] 通过 goctl 生成代码，不手写 handler/routes/types
[ ] logic 文件中有实际业务逻辑（不是空壳）
[ ] ServiceContext 注入了所有需要的依赖
[ ] 配置文件中不包含硬编码的密钥/密码（用环境变量或 .env）
[ ] 新服务初期不拆分微服务
[ ] 中间件在 middleware 目录下独立定义
[ ] 每个服务有 systemd 配置（services/*/systemd/*.service）
[ ] 新服务在 backend/Makefile 的 SERVICES 列表中注册
```

---

## systemd 服务管理

### 背景

使用 scaffold 生成的项目采用 monorepo 结构，每个 go-zero 服务通过 systemd 管理。

### 目录结构

```
backend/
├── apis/                    # .api 定义（单一事实源）
├── services/
│   └── <service-name>/
│       ├── main.go          # 服务入口
│       ├── internal/        # goctl 生成 + 手写逻辑
│       ├── etc/             # YAML 配置
│       └── systemd/
│           └── <service>.service  # systemd 单元文件
├── pkg/                     # 共享包
├── migrations/              # SQL DDL
├── Makefile                 # build + systemd 管理
└── bin/                     # 编译产出
```

### systemd 单元文件示例

```ini
[Unit]
Description=my-app - user-service
After=network.target mysql.service redis.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/my-app/backend
ExecStart=/opt/my-app/backend/bin/user-service -f /opt/my-app/backend/services/user-service/etc/user-service.yaml
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal
SyslogIdentifier=user-service

[Install]
WantedBy=multi-user.target
```

### 管理命令

```bash
# 编译所有服务
cd backend && make build

# 安装/启用 systemd 单元（需 sudo）
make install-systemd

# 控制
make start    # 启动所有服务
make stop     # 停止所有服务
make restart  # 重启所有服务
make status   # 查看所有服务状态

# 单服务控制
sudo systemctl start user-service
sudo journalctl -u user-service -f
```

### 添加新服务

1. 在 `backend/apis/` 中定义 `.api` 文件
2. 运行 `goctl api go -api apis/<name>.api -dir services/<name>/` 生成骨架
3. 在 `services/<name>/systemd/` 下创建 `.service` 文件
4. 在 `backend/Makefile` 的 `SERVICES` 列表中加入新服务名
5. 运行 `make build && make install-systemd` 部署

### 多环境配置

每个服务支持多环境配置：

```
services/user-service/etc/user-service.yaml             # 开发
services/user-service/etc/user-service-staging.yaml     # 预发布
services/user-service/etc/user-service-production.yaml  # 生产
```

启动时通过 `-f` 指定配置文件。
