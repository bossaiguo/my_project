# DATA-MODEL.md — 数据建模规范

> 通用规则。不绑定任何具体项目。数据库使用 MySQL。

## 核心原则：DDL First

**SQL DDL 是数据模型的唯一事实源。** 不是 ORM 模型文件，不是注释中的 schema 描述，而是可以 `source` 执行的 `.sql` 文件。

go-zero 通过 `goctl model mysql ddl -src <sql文件> -dir ./model -c` 从 DDL 生成 Go model 代码。因此 DDL 同时也是代码生成器的输入。

### 数据建模的开发顺序

```
1. 写 SQL DDL（定义表结构、索引）
2. goctl model 生成 Go model 代码
3. 写 migration 文件（放入 backend/migrations/）
4. 在 logic 层使用生成的 model
```

---

## 表命名规范

### 命名规则

- 用小写蛇形命名：`user_orders` 不是 `UserOrders` 或 `userOrders`
- 表名用复数：`users` 不是 `user`
- 关联表：`<表1>_<表2>` 或 `<动作>_<资源>`：`user_favorites`、`order_items`
- 不使用保留字作为表名

### 反例

```
User          — 大写 ❌
userProfile   — 驼峰 ❌
user_profile  — 单数 ❌（应用 users）
tbl_users     — 无意义前缀 ❌
```

---

## 列约定

### 每张表必须包含的列

```sql
CREATE TABLE users (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    -- ... 业务列 ...
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at  DATETIME NULL DEFAULT NULL COMMENT '软删除时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='表注释';
```

| 列名 | 类型 | 说明 |
|------|------|------|
| `id` | `BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY` | 主键，统一使用 unsigned bigint |
| `created_at` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP` | 由数据库自动设置 |
| `updated_at` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 每次 UPDATE 自动更新 |
| `deleted_at` | `DATETIME NULL DEFAULT NULL` | NULL = 未删除，非 NULL = 软删除时间 |

### 列命名

- 蛇形命名：`user_name` 不是 `userName`
- 布尔列用 `is_` 前缀：`is_active`、`is_deleted`
- 状态列用 `status`（TINYINT）而非 `state`（保留字）
- 外键列：`<关联表单数>_id`，如 `user_id`、`order_id`
- 每列必须有 `COMMENT`

### 类型选择

| 场景 | 类型 |
|------|------|
| 主键/外键 | `BIGINT UNSIGNED` |
| 短字符串（≤255） | `VARCHAR(N)` |
| 长文本 | `TEXT` |
| 状态/枚举 | `TINYINT`（不要用 ENUM） |
| 金额 | `BIGINT`（存分为单位，绝不用 FLOAT） |
| 布尔 | `TINYINT(1)` |
| 时间 | `DATETIME`（不用 TIMESTAMP，有 2038 问题） |
| JSON 数据 | `JSON`（仅 MySQL 5.7+，谨慎使用） |

---

## 索引策略

### 必须建索引的场景

1. **外键列** — 所有 `_id` 结尾的列
2. **WHERE 条件列** — 查询中频繁作为过滤条件的列
3. **ORDER BY 列** — 排序字段
4. **UNIQUE 约束** — 业务上要求唯一的列（`username`、`email`、`phone`）

### 索引命名

```sql
-- 普通索引
INDEX idx_<column> (<column>)

-- 唯一索引
UNIQUE KEY uk_<column> (<column>)

-- 复合索引
INDEX idx_<col1>_<col2> (<col1>, <col2>)
```

### 不要做的事

- 给每个列加索引 —— 索引有写入代价
- 给低基数列单独建索引 —— `is_active`（只有 0/1）单独建索引用处不大
- 前缀模糊查询 —— `LIKE '%keyword%'` 无法用索引，考虑用 ElasticSearch 或全文索引

---

## Migration 管理

go-zero 没有内置 migration 工具。采用版本化 SQL 文件方案：

```
backend/migrations/
  001_create_users.sql
  002_create_orders.sql
  003_add_email_to_users.sql
  004_create_order_items.sql
```

### Migration 文件格式

```sql
-- Migration: 001_create_users
-- Description: 创建用户表
-- Created: 2026-04-28

CREATE TABLE users (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    username    VARCHAR(64)  NOT NULL DEFAULT '' COMMENT '用户名',
    password    VARCHAR(128) NOT NULL DEFAULT '' COMMENT '密码哈希',
    email       VARCHAR(128) NOT NULL DEFAULT '' COMMENT '邮箱',
    status      TINYINT      NOT NULL DEFAULT 1  COMMENT '状态: 1=正常 0=禁用',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at  DATETIME     NULL     DEFAULT NULL COMMENT '软删除时间',
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

### Migration 执行规则

1. 开发环境：手动 `mysql -u root -p <database> < backend/migrations/XXX.sql`
2. 按版本号顺序执行，不跳过
3. 已执行的 migration 不可修改 —— 如果表结构需要调整，写新的 migration（如 `003_add_xxx.sql` 用 ALTER TABLE）
4. 每次 migration 后运行 `goctl model mysql ddl` 重新生成 model 代码

---

## Model 代码生成

```bash
# 从 DDL 文件生成
goctl model mysql ddl -src backend/migrations/001_create_users.sql -dir backend/model -c

# -c 参数启用 Redis 缓存
```

生成后，`backend/model/` 下的文件：

```
usermodel.go         # 可在此文件添加自定义查询方法
usermodel_gen.go     # 自动生成，不要手动修改
vars.go              # 表名、缓存 key 常量
```

### 自定义查询

自动生成的 model 提供基础的 CRUD。复杂查询在 `usermodel.go` 中添加：

```go
func (m *defaultUserModel) FindByEmail(ctx context.Context, email string) (*User, error) {
    query := fmt.Sprintf("SELECT %s FROM %s WHERE email = ? AND deleted_at IS NULL LIMIT 1", userRows, m.table)
    var resp User
    err := m.conn.QueryRowCtx(ctx, &resp, query, email)
    if err != nil {
        if err == sqlc.ErrNotFound {
            return nil, ErrNotFound
        }
        return nil, err
    }
    return &resp, nil
}
```

---

## 数据建模检查清单

```
[ ] 所有表有 COMMENT 注释
[ ] 所有列有 COMMENT 注释
[ ] 每张表包含 id / created_at / updated_at / deleted_at 四个必要列
[ ] 外键列已建索引
[ ] UNIQUE 约束覆盖业务唯一字段
[ ] 金额字段使用 BIGINT 存分
[ ] 不用 ENUM 类型
[ ] 表名/列名用小写蛇形命名
[ ] Migration 文件版本号连续
[ ] 每次 DDL 变更后重新生成 model 代码
```
