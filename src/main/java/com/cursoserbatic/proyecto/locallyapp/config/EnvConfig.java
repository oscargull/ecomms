package com.cursoserbatic.proyecto.locallyapp.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.annotation.Configuration;

import jakarta.annotation.PostConstruct;

/**
 * carga archivo .env y hace las variables disponibles para Spring Boot
**/
@Configuration
public class EnvConfig {

    static {
        cargarEnv();
    }

    private static void cargarEnv() {
        try {
            Dotenv dotenv = Dotenv.configure()
                    .ignoreIfMissing()
                    .load();

            dotenv.entries().forEach(entry -> {
                String key = entry.getKey();
                String value = entry.getValue();
                if (System.getProperty(key) == null && System.getenv(key) == null) {
                    System.setProperty(key, value);
                }
            });
        } catch (Exception e) {
            System.err.println("Warning: No se pudo cargar el archivo .env: " + e.getMessage());
            System.err.println("El archivo .env debe existir en la raíz del proyecto o establece las variables de entorno.");
        }
    }

    @PostConstruct
    public void init() {
        // fallback
        cargarEnv();
    }
}

