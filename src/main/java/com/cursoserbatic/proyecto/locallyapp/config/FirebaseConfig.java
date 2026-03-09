package com.cursoserbatic.proyecto.locallyapp.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;

/**
 * Configuración de Firebase Admin SDK
 * Inicializa Firebase con las credenciales del service account
 */
@Configuration
@Slf4j
public class FirebaseConfig {

    @Value("${firebase.service-account.path:firebase-service-account.json}")
    private String serviceAccountPath;

    @PostConstruct
    public void inicializar() {
        try {
            // Intentar cargar desde classpath primero (recomendado para producción)
            InputStream serviceAccount = null;
            
            try {
                ClassPathResource resource = new ClassPathResource(serviceAccountPath);
                if (resource.exists()) {
                    serviceAccount = resource.getInputStream();
                    log.info("Cargando Firebase service account desde classpath: {}", serviceAccountPath);
                }
            } catch (Exception e) {
                log.debug("No se encontró en classpath, intentando ruta absoluta...");
            }
            
            // Si no está en classpath, intentar ruta absoluta (para desarrollo)
            if (serviceAccount == null) {
                try {
                    serviceAccount = new FileInputStream(serviceAccountPath);
                    log.info("Cargando Firebase service account desde ruta absoluta: {}", serviceAccountPath);
                } catch (Exception e) {
                    log.warn("No se encontró en ruta absoluta, intentando ruta por defecto...");
                }
            }
            
            // Último intento: ruta por defecto relativa al proyecto
            if (serviceAccount == null) {
                String defaultPath = "src/main/resources/firebase-service-account.json";
                try {
                    serviceAccount = new FileInputStream(defaultPath);
                    log.info("Cargando Firebase service account desde ruta por defecto: {}", defaultPath);
                } catch (Exception e) {
                    log.error("❌ No se pudo encontrar el archivo de credenciales de Firebase");
                    log.error("   Buscado en:");
                    log.error("   - classpath: {}", serviceAccountPath);
                    log.error("   - ruta absoluta: {}", serviceAccountPath);
                    log.error("   - ruta por defecto: {}", defaultPath);
                    log.error("   Por favor, descarga el archivo desde Firebase Console y colócalo en src/main/resources/");
                    return;
                }
            }

            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                    .build();

            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseApp.initializeApp(options);
                log.info("✅ Firebase Admin SDK inicializado exitosamente");
            } else {
                log.info("ℹ️ Firebase ya estaba inicializado");
            }
            
            serviceAccount.close();
            
        } catch (IOException e) {
            log.error("❌ Error inicializando Firebase: {}", e.getMessage(), e);
            throw new RuntimeException("No se pudo inicializar Firebase: " + e.getMessage(), e);
        }
    }
}

