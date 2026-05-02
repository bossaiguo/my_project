-- Migration: <version>_<description>
-- Description: <what this migration does>
-- Created: <YYYY-MM-DD>

-- 示例建表

CREATE TABLE <table_name> (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    <columns>   <type>         NOT NULL DEFAULT '' COMMENT '<comment>',
    created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at  DATETIME       NULL DEFAULT NULL COMMENT '软删除时间',
    UNIQUE KEY uk_<unique_column> (<unique_column>),
    INDEX idx_<index_column> (<index_column>)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='<table comment>';

-- 示例 ALTER TABLE

ALTER TABLE <table_name> ADD COLUMN <column_name> <type> NOT NULL DEFAULT '' COMMENT '<comment>';
ALTER TABLE <table_name> ADD INDEX idx_<column_name> (<column_name>);
