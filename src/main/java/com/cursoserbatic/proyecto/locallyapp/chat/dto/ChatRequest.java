package com.cursoserbatic.proyecto.locallyapp.chat.dto;

import java.util.Map;

public class ChatRequest {
    private String message;
    private String userRole;
    private Map<String, Object> context;

    public ChatRequest() {}

    public ChatRequest(String message, String userRole) {
        this.message = message;
        this.userRole = userRole;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getUserRole() {
        return userRole;
    }

    public void setUserRole(String userRole) {
        this.userRole = userRole;
    }

    public Map<String, Object> getContext() {
        return context;
    }

    public void setContext(Map<String, Object> context) {
        this.context = context;
    }
}

