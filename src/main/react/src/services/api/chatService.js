import { apiClient } from './baseApi';

export const chatService = {
    getMessages: () => apiClient.get('/chat'),
    
    /**
     * Send a message to Spring backend, which calls the LangChain-based chatbot.
     * @param {string} message - The message to send
     * @param {string} userRole - Optional user role (buyer/seller)
     * @param {object|null} uiContext - Optional lightweight UI/DOM context
     * @returns {Promise<Object>} The response with at least { message, structuredData }
     */
    async sendMessage(message, userRole = 'buyer', uiContext = null) {
        if (!message || !message.trim()) {
            throw new Error('Message is required');
        }

        try {
            const payload = {
                message: message.trim(),
                userRole: userRole,
            };

            // Enviamos el contexto de la UI si existe, para que el backend
            // pueda construir un prompt más rico y contextualizado.
            if (uiContext) {
                payload.context = uiContext;
            }

            const response = await apiClient.post('/chat', payload);

            // Spring devuelve ChatResponse con campos:
            // { message, agent_used, structured_data, requires_backend_action }
            return {
                message: response.message || response.response || 'No response received',
                structuredData: response.structured_data || response.structuredData || {},
                agentUsed: response.agent_used || response.agentUsed || null,
            };
        } catch (error) {
            console.error('Error sending message to chat service:', error);
            throw error;
        }
    },
};