.PHONY: types-gen types-check help

# 从 backend/apis/*.api 生成前端 TypeScript 类型
types-gen:
	@node scripts/generate-types.js
	@echo "Types generated → frontend/src/types/api.ts"

# CI 检查：验证生成的类型是否与 .api 文件同步
types-check:
	@node scripts/generate-types.js
	@if git diff --exit-code frontend/src/types/api.ts > /dev/null 2>&1; then \
		echo "PASS: Type definitions in sync with .api files"; \
	else \
		echo "FAIL: frontend/src/types/api.ts is out of sync. Run 'make types-gen' and commit the result."; \
		exit 1; \
	fi

help:
	@echo "make types-gen    - Generate TS types from .api files"
	@echo "make types-check  - Verify TS types are in sync with .api files"
