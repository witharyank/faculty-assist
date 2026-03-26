package com.facultyassist.attendance.config;

/**
 * Hibernate SQLite dialect configuration for this project.
 *
 * <p>This class extends Hibernate's community SQLite dialect, which itself extends
 * {@code org.hibernate.dialect.Dialect} and provides:
 * basic SQLite SQL type mappings, identity column support, and LIMIT clause handling.
 */
public class SQLiteDialect extends org.hibernate.community.dialect.SQLiteDialect {

    /**
     * Default constructor.
     */
    public SQLiteDialect() {
        super();
    }
}
