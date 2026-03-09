package com.cursoserbatic.proyecto.locallyapp.chat.service;

import com.cursoserbatic.proyecto.locallyapp.chat.dto.ChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * ChatService simplificado que llama directamente al agente LangChain.
 * Ya no hay flujo de trabajo de dos fases - LangChain maneja todo automáticamente.
 */
@Service
public class ChatService {
    
    private static final Logger logger = LoggerFactory.getLogger(ChatService.class);

    @Value("${chatbot.service.url:http://127.0.0.1:8001}")
    private String chatbotServiceUrl;

    private final RestTemplate restTemplate;

    public ChatService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * procesa mensaje de chat llamando al agente LangChain.
     * el agente decidirá automáticamente cuándo llamar a los endpoints de herramientas de Spring.
     */
    public ChatResponse procesarMensaje(String userMessage, String userRole, Map<String, Object> context) {
        try {
            String url = chatbotServiceUrl + "/chat";
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("message", userMessage);
            requestBody.put("user_role", userRole != null ? userRole : "buyer");
            // Pasamos el contexto de la UI como ui_context al servicio de LangChain
            if (context != null && !context.isEmpty()) {
                requestBody.put("ui_context", context);
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            logger.info("Calling LangChain agent with message: {}", userMessage);
            ResponseEntity<ChatResponse> response = restTemplate.postForEntity(
                url, 
                request, 
                ChatResponse.class
            );
            
            ChatResponse chatResponse = response.getBody();
            logger.info("Received response from LangChain agent");
            
            return chatResponse != null ? chatResponse : new ChatResponse(
                "Lo siento, no recibí una respuesta del asistente. Por favor, intenta de nuevo.",
                "error",
                new HashMap<>()
            );

        } catch (Exception e) {
            logger.error("Error calling LangChain agent: {}", e.getMessage(), e);
            
            Map<String, Object> errorData = new HashMap<>();
            errorData.put("error", e.getMessage());
            
            return new ChatResponse(
                "Lo siento, ocurrió un error al procesar tu mensaje. Por favor, intenta de nuevo.",
                "error",
                errorData
            );
        }
    }
}

