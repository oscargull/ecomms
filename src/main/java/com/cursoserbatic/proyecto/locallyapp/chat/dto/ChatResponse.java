package com.cursoserbatic.proyecto.locallyapp.chat.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;

public class ChatResponse {
    private String message;
    
    @JsonProperty("agent_used")
    private String agentUsed;
    
    @JsonProperty("structured_data")
    private Map<String, Object> structuredData;
    
    @JsonProperty("requires_backend_action")
    private boolean requiresBackendAction;

    public ChatResponse() {}

    public ChatResponse(String message, String agentUsed, Map<String, Object> structuredData) {
        this.message = message;
        this.agentUsed = agentUsed;
        this.structuredData = structuredData;
        this.requiresBackendAction = false;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getAgentUsed() {
        return agentUsed;
    }

    public void setAgentUsed(String agentUsed) {
        this.agentUsed = agentUsed;
    }

    public Map<String, Object> getStructuredData() {
        return structuredData;
    }

    public void setStructuredData(Map<String, Object> structuredData) {
        this.structuredData = structuredData;
    }

    public boolean isRequiresBackendAction() {
        return requiresBackendAction;
    }

    public void setRequiresBackendAction(boolean requiresBackendAction) {
        this.requiresBackendAction = requiresBackendAction;
    }
}

