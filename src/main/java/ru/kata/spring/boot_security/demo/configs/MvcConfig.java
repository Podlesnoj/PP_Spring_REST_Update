package ru.kata.spring.boot_security.demo.configs;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class MvcConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Эти настройки теперь избыточны, так как есть контроллеры
        // Оставляем только если хотим перенаправления
        registry.addViewController("/login").setViewName("login");
        // Добавляем mapping для ошибок
        registry.addViewController("/error").setViewName("error");
    }
}