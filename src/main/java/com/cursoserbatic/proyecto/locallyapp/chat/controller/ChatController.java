package com.cursoserbatic.proyecto.locallyapp.chat.controller;

import com.cursoserbatic.proyecto.locallyapp.chat.service.ChatService;
import com.cursoserbatic.proyecto.locallyapp.chat.dto.ChatResponse;
import com.cursoserbatic.proyecto.locallyapp.chat.dto.ChatRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponse> manejarChat(@RequestBody ChatRequest request) {
        // solo reenvía al servicio de chatbot - deja que él determine la intención
        ChatResponse response = chatService.procesarMensaje(
            request.getMessage(),
            request.getUserRole() != null ? request.getUserRole() : "buyer",
            request.getContext()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> obtenerMensajes() {
        // retorna array vacío por ahora - se puede implementar historial de mensajes después
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
}

