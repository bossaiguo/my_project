# Handler Template

> 模板。复制后填写。go-zero Handler 层标准结构。

```go
package handler

import (
    "net/http"
    "github.com/zeromicro/go-zero/rest/httpx"
    "<project>/backend/api/internal/logic"
    "<project>/backend/api/internal/svc"
    "<project>/backend/api/internal/types"
)

func <Name>Handler(svcCtx *svc.ServiceContext) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        var req types.<ReqType>
        if err := httpx.Parse(r, &req); err != nil {
            httpx.ErrorCtx(r.Context(), w, err)
            return
        }

        l := logic.New<Name>Logic(r.Context(), svcCtx)
        resp, err := l.<Method>(&req)
        if err != nil {
            httpx.ErrorCtx(r.Context(), w, err)
        } else {
            httpx.OkJsonCtx(r.Context(), w, resp)
        }
    }
}
```

**注意：Handler 只能做三件事**：
1. Parse request（`httpx.Parse`）
2. Call Logic（`logic.NewXxxLogic`）
3. Write response（`httpx.OkJson` / `httpx.Error`）

禁止在 Handler 中写校验逻辑、查询数据库、判断业务规则。
