package com.amazin.app.chat.controller;

import com.amazin.app.chat.service.ChatService;
import com.amazin.app.chat.dto.ChatResponse;
import com.amazin.app.chat.dto.ChatRequest;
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
    public ResponseEntity<ChatResponse> handleChat(@RequestBody ChatRequest request) {
        // solo reenvía al service de chatbot - deja que él determine la intención
        ChatResponse response = chatService.processMessage(
            request.getMessage(),
            request.getUserRole() != null ? request.getUserRole() : "buyer",
            request.getContext()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getMessages() {
        // retorna array vacío por ahora - se puede implementar historial de messages después
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
}

