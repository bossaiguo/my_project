package logic

import (
	"context"
	"errors"

	"my-project/backend/services/user/internal/svc"
	"my-project/backend/services/user/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type LoginLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewLoginLogic(ctx context.Context, svcCtx *svc.ServiceContext) *LoginLogic {
	return &LoginLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *LoginLogic) Login(req *types.LoginReq) (*types.LoginResp, error) {
	// TODO: 连接数据库后，校验用户名密码
	l.Logger.Infof("Login: username=%s", req.Username)

	if req.Username == "" || req.Password == "" {
		return nil, errors.New("username and password are required")
	}

	// mock: any non-empty credentials succeed
	return &types.LoginResp{
		Code:    0,
		Message: "ok",
		Data: types.LoginData{
			Token: "mock-jwt-token",
		},
	}, nil
}
