package logic

import (
	"context"

	"my-project/backend/services/user/internal/svc"
	"my-project/backend/services/user/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetUserInfoLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetUserInfoLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetUserInfoLogic {
	return &GetUserInfoLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetUserInfoLogic) GetUserInfo(req *types.GetUserInfoReq) (*types.GetUserInfoResp, error) {
	// TODO: 连接数据库后，从 model 层查询用户信息
	// 当前返回 mock 数据，便于前端联调
	l.Logger.Infof("GetUserInfo: id=%d", req.Id)

	return &types.GetUserInfoResp{
		Code:    0,
		Message: "ok",
		Data: types.UserInfo{
			Id:       req.Id,
			Username: "demo_user",
			Email:    "demo@example.com",
			Status:   1,
		},
	}, nil
}
