# API Specification: <Feature Name>

> 模板。复制后填写。

## Service Info

```api
info(
  title: "<service-name>"
  desc:  "<一句话描述>"
  version: "1.0"
  author: "<author>"
)
```

## Endpoints

### <METHOD> <URL>

- **Handler**: <HandlerName>
- **Description**: <一句话描述>
- **Middleware**: <中间件列表>

**Request:**
```api
type <XxxReq> {
    Field1 string `json:"field1"`
    Field2 int    `json:"field2,optional"`
}
```

**Response:**
```api
type <XxxResp> {
    Code    int     `json:"code"`
    Message string  `json:"message"`
    Data    <XxxData> `json:"data"`
}
```

**Error Codes:**
| Code | Message | When |
|------|---------|------|
| 0 | success | normal |
| 10001 | unauthorized | not logged in |
| 20001 | not found | resource missing |

## Shared Types

```api
type <SharedType> {
    Id       int64  `json:"id"`
    Name     string `json:"name"`
    Status   int    `json:"status"`
}
```

## Migration Required

- Migration file: `backend/migrations/XXX_description.sql`
- New tables: ...
- Modified tables: ...
