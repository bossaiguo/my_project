# Logic Template

> 模板。复制后填写。go-zero Logic 层标准结构。

```go
package logic

import (
    "context"
    "github.com/zeromicro/go-zero/core/logx"
    "<project>/backend/api/internal/svc"
    "<project>/backend/api/internal/types"
)

type <Name>Logic struct {
    ctx    context.Context
    svcCtx *svc.ServiceContext
    logx.Logger
}

func New<Name>Logic(ctx context.Context, svcCtx *svc.ServiceContext) *<Name>Logic {
    return &<Name>Logic{
        ctx:    ctx,
        svcCtx: svcCtx,
        Logger: logx.WithContext(ctx),
    }
}

func (l *<Name>Logic) <Method>(req *types.<ReqType>) (*types.<RespType>, error) {
    // Phase 1: 参数校验（快速失败）
    if req.Field == "" {
        return nil, errors.NewCodeError(errors.ErrParamInvalid, "field is required")
    }

    // Phase 2: 数据查询
    // data, err := l.svcCtx.XxxModel.FindOne(l.ctx, req.Id)
    // if err != nil {
    //     if err == model.ErrNotFound {
    //         return nil, errors.ErrNotFound
    //     }
    //     l.Logger.Errorf("query xxx failed: %v", err)
    //     return nil, errors.ErrInternal
    // }

    // Phase 3: 核心操作

    // Phase 4: 响应组装
    return &types.<RespType>{
        Data: types.<DataType>{
            // ...
        },
    }, nil
}
```
