package com.flipkart.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Extra MVC config on top of Spring Boot's auto-configuration.
 * (No @EnableWebMvc: it would switch off Boot's Jackson settings, static resources and springdoc wiring.)
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Uploaded files
        registry.addResourceHandler("/uploads/**")
            .addResourceLocations("file:./uploads/");
    }
}
