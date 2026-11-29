package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        // ✅ Profile Images
        registry.addResourceHandler("/profile-images/**")
                .addResourceLocations("file:/C:/uploads/profile-images")
                .setCachePeriod(3600)
                .resourceChain(false);

        // 🔥 ADD THIS (QR Images)
        registry.addResourceHandler("/qr-images/**")
                .addResourceLocations("file:/C:/Users/madha/OneDrive/Documents/Indhuja/Amagle Software/qr-code-img/")
                .setCachePeriod(3600)
                .resourceChain(false);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/profile-images/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET")
                .allowedHeaders("*");

        // 🔥 ADD THIS FOR QR IMAGES
        registry.addMapping("/qr-images/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET")
                .allowedHeaders("*");
    }
}