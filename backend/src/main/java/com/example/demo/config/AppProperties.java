package com.example.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AppProperties {

    @Value("${app.id}")
    private String appId;

    public String getAppId() {
        return appId;
    }
}