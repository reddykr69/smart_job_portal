package com.jobportal.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DriverManager;

@Configuration
public class DataSourceConfig {

    @Value("${spring.datasource.url}")
    private String pgUrl;

    @Value("${spring.datasource.username}")
    private String pgUsername;

    @Value("${spring.datasource.password}")
    private String pgPassword;

    @Bean
    public DataSource dataSource() {
        try {
            DriverManager.setLoginTimeout(2);
            try (Connection conn = DriverManager.getConnection(pgUrl, pgUsername, pgPassword)) {
                if (conn != null && !conn.isClosed()) {
                    return DataSourceBuilder.create()
                            .url(pgUrl)
                            .username(pgUsername)
                            .password(pgPassword)
                            .driverClassName("org.postgresql.Driver")
                            .build();
                }
            }
        } catch (Exception ex) {
            System.out.println("[SmartJobPortal] PostgreSQL not reachable (" + ex.getMessage() + "). Falling back to embedded H2 in PostgreSQL mode.");
        }

        return DataSourceBuilder.create()
                .url("jdbc:h2:file:./data/jobportal;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH")
                .username("sa")
                .password("")
                .driverClassName("org.h2.Driver")
                .build();
    }
}
