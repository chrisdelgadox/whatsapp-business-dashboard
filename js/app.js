// Configuración de asistentes - URLs CORREGIDAS Y VALIDADAS
const ASSISTANTS = {
    personal: {
        name: "Asistente Personal",
        avatar: "AP",
        color: "#128C7E",
        webhookUrl: "https://n8n-chris-pnbq.onrender.com/webhook/asistente-virtual",
        initialMessage: "¡Hola! Soy tu asistente personal. Estoy aquí para ayudarte con organización de tareas, recordatorios, gestión de agenda y cualquier cosa que necesites para optimizar tu día a día. ¿En qué puedo asistirte hoy?",
        preview: "Tu asistente personal para tareas diarias"
    },
    director: {
        name: "Director de Empresa", 
        avatar: "DE",
        color: "#25A5F7",
        webhookUrl: "https://n8n-chris-pnbq.onrender.com/webhook/ceo-metrics",
        initialMessage: "Buen día, soy su asistente ejecutivo. Estoy aquí para ayudarle con análisis de negocio, informes, toma de decisiones estratégicas y gestión empresarial. ¿En qué área específica necesita asistencia?",
        preview: "Asistente ejecutivo para decisiones empresariales"
    },
    ecommerce: {
        name: "Asistente eCommerce Inteligente",
        avatar: "EC", 
        color: "#FF6B35",
        webhookUrl: "https://n8n-chris-pnbq.onrender.com/webhook/ecommerce",
        initialMessage: `🛍️ **AGENTE ECOMMERCE INTELIGENTE** 🤖

¡Hola! Soy tu asistente de ventas especializado.

**¿Qué puedo hacer por ti?**
🔍 Buscar productos 
🛒 Gestionar carrito
🚚 Seguimiento de pedidos
🎯 Ofertas y descuentos
💳 Procesar pagos

*Escribe lo que necesites:*`,
        preview: "🤖 Agente n8n - Búsqueda, carrito, tracking"
    },
    desarrollador: {
        name: "Christopher Rodríguez",
        avatar: "CR",
        color: "#6C47AF", 
        webhookUrl: "https://n8n-chris-pnbq.onrender.com/webhook/ad45c7ad-e83d-4d21-85ce-8992736d589b",
        initialMessage: "Hola, soy Christopher Rodríguez - Desarrollador Full Stack especializado en crear soluciones tecnológicas innovadoras. ¿En qué proyecto estás trabajando o qué desafío tecnológico necesitas resolver?",
        preview: "Desarrollador Full Stack"
    }
};

class WhatsAppApp {
    constructor() {
        this.currentAssistant = null;
        this.conversationHistory = {};
        this.isMobile = window.innerWidth <= 768;
        this.initializeHistory();
    }

    initializeHistory() {
        Object.keys(ASSISTANTS).forEach(assistant => {
            this.conversationHistory[assistant] = [];
        });
    }

    initialize() {
        this.checkMobileView();
        this.renderSidebar();
        this.setupEventListeners();
        this.setupResponsive();
        console.log('WhatsApp Business App initialized - Mobile:', this.isMobile);
        
        // Mostrar URLs de webhooks para debugging
        console.log('🔧 Webhooks configurados CORRECTAMENTE:');
        Object.keys(ASSISTANTS).forEach(key => {
            console.log(`  ${ASSISTANTS[key].name}: ${ASSISTANTS[key].webhookUrl}`);
        });
    }

    checkMobileView() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 768;
        
        // Si cambió el tamaño y hay un asistente activo, actualizar headers
        if (wasMobile !== this.isMobile && this.currentAssistant) {
            this.updateHeaderVisibility();
        }
    }

    setupResponsive() {
        window.addEventListener('resize', () => {
            this.checkMobileView();
        });
    }

    renderSidebar() {
        const chatsList = document.getElementById('chatsList');
        let html = '';
        
        Object.keys(ASSISTANTS).forEach((key, index) => {
            html += `
                <div class="chat-item" data-assistant="${key}">
                    <div class="chat-avatar assistant-${index + 1}">${ASSISTANTS[key].avatar}</div>
                    <div class="chat-info">
                        <div class="chat-header">
                            <div class="chat-name">${ASSISTANTS[key].name}</div>
                            <div class="chat-time">Ahora</div>
                        </div>
                        <div class="chat-preview">
                            <div class="chat-message">${ASSISTANTS[key].preview}</div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        chatsList.innerHTML = html;
    }

    setupEventListeners() {
        // Event delegation para los items del chat
        document.getElementById('chatsList').addEventListener('click', (e) => {
            const chatItem = e.target.closest('.chat-item');
            if (chatItem) {
                const assistantKey = chatItem.getAttribute('data-assistant');
                this.switchAssistant(assistantKey);
            }
        });

        // Envío de mensajes
        document.getElementById('sendButton').addEventListener('click', () => {
            this.handleSendMessage();
        });

        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendMessage();
            }
        });

        // Quick replies usando event delegation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quick-reply')) {
                this.handleQuickReply(e.target.textContent);
            }
        });

        // Navegación móvil
        document.getElementById('mobileMenuToggle').addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        document.getElementById('backButton').addEventListener('click', () => {
            this.showMobileSidebar();
        });
    }

    toggleMobileMenu() {
        const sidebar = document.getElementById('sidebar');
        const chatArea = document.getElementById('chatArea');
        
        sidebar.classList.toggle('hidden');
        chatArea.classList.toggle('hidden');
    }

    showMobileSidebar() {
        document.getElementById('sidebar').classList.remove('hidden');
        document.getElementById('chatArea').classList.add('hidden');
    }

    showMobileChat() {
        document.getElementById('sidebar').classList.add('hidden');
        document.getElementById('chatArea').classList.remove('hidden');
    }

    switchAssistant(assistantKey) {
        console.log('🔄 Switching to assistant:', assistantKey);
        
        // Remover clase active de todos
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Agregar clase active al seleccionado
        const selectedItem = document.querySelector(`[data-assistant="${assistantKey}"]`);
        if (selectedItem) {
            selectedItem.classList.add('active');
        }

        this.currentAssistant = assistantKey;
        const assistant = ASSISTANTS[assistantKey];

        // Navegación móvil
        if (this.isMobile) {
            this.showMobileChat();
        }

        // Actualizar headers del chat
        this.updateChatHeaders(assistant);
        this.showChatArea();

        // Limpiar mensajes anteriores
        const messagesContainer = document.getElementById('messagesContainer');
        messagesContainer.innerHTML = '';

        // Cargar historial o mostrar mensaje inicial
        if (this.conversationHistory[assistantKey].length === 0) {
            this.addMessageToChat(assistant.initialMessage, false);
            this.conversationHistory[assistantKey].push({
                text: assistant.initialMessage,
                isSent: false,
                timestamp: new Date()
            });
        } else {
            this.loadConversationHistory(assistantKey);
        }

        // Enfocar el input
        document.getElementById('messageInput').focus();
    }

    updateChatHeaders(assistant) {
        // Header desktop
        document.getElementById('contactAvatar').textContent = assistant.avatar;
        document.getElementById('contactAvatar').style.backgroundColor = assistant.color;
        document.getElementById('contactName').textContent = assistant.name;
        document.getElementById('contactStatus').textContent = 'en línea';

        // Header móvil
        document.getElementById('mobileContactAvatar').textContent = assistant.avatar;
        document.getElementById('mobileContactAvatar').style.backgroundColor = assistant.color;
        document.getElementById('mobileContactName').textContent = assistant.name;
        document.getElementById('mobileContactStatus').textContent = 'en línea';
    }

    showChatArea() {
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('messagesContainer').style.display = 'flex';
        document.getElementById('inputContainer').style.display = 'flex';
        
        // Mostrar solo el header correcto según el dispositivo
        this.updateHeaderVisibility();
    }

    updateHeaderVisibility() {
        if (this.isMobile) {
            document.getElementById('mobileBackHeader').style.display = 'flex';
            document.getElementById('chatHeader').style.display = 'none';
        } else {
            document.getElementById('mobileBackHeader').style.display = 'none';
            document.getElementById('chatHeader').style.display = 'flex';
        }
    }

    addMessageToChat(text, isSent = false) {
        const messagesContainer = document.getElementById('messagesContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isSent ? 'sent' : 'received'}`;
        
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            ${text.replace(/\n/g, '<br>')}
            <div class="message-time">${time}</div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async handleSendMessage() {
        if (!this.currentAssistant) {
            alert('Por favor, selecciona un asistente primero');
            return;
        }
        
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();
        
        if (!message) return;
        
        // Agregar mensaje del usuario
        this.addMessageToChat(message, true);
        this.conversationHistory[this.currentAssistant].push({
            text: message,
            isSent: true,
            timestamp: new Date()
        });
        
        messageInput.value = '';
        
        // Enviar a n8n
        await this.sendToN8N(message);
    }

    async handleQuickReply(option) {
        this.addMessageToChat(option, true);
        this.conversationHistory[this.currentAssistant].push({
            text: option,
            isSent: true,
            timestamp: new Date()
        });

        await this.sendToN8N(option);
    }

    async sendToN8N(message) {
        if (!this.currentAssistant) return;

        const assistant = ASSISTANTS[this.currentAssistant];
        
        try {
            this.showTypingIndicator();

            const payload = {
                message: message,
                sessionId: 'user_' + Date.now(),
                userTier: 'regular'
            };

            console.log('🔗 Enviando a n8n:', {
                url: assistant.webhookUrl,
                payload: payload,
                assistant: this.currentAssistant
            });

            // Intentar múltiples métodos para evitar CORS
            const response = await this.makeCorsRequest(assistant.webhookUrl, payload);

            console.log('📨 Respuesta HTTP:', response.status);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('✅ Respuesta n8n recibida:', data);
            
            this.hideTypingIndicator();
            
            // Procesar respuesta
            if (data.response) {
                const formattedResponse = data.response.replace(/\\\\n/g, '\n');
                this.addMessageToChat(formattedResponse);
                this.conversationHistory[this.currentAssistant].push({
                    text: formattedResponse,
                    isSent: false,
                    timestamp: new Date()
                });

                // Mostrar botones si están disponibles
                if (data.buttons && data.buttons.length > 0) {
                    setTimeout(() => {
                        this.showQuickReplies(data.buttons);
                    }, 500);
                }
            } else {
                this.addMessageToChat("He procesado tu solicitud. ¿En qué más puedo ayudarte?");
            }

        } catch (error) {
            console.error('❌ Error conectando con n8n:', error);
            this.hideTypingIndicator();
            
            const errorMessage = this.getFallbackResponse(this.currentAssistant, error, message);
            this.addMessageToChat(errorMessage);
            this.conversationHistory[this.currentAssistant].push({
                text: errorMessage,
                isSent: false,
                timestamp: new Date()
            });
        }
    }

    // Método mejorado para manejar CORS
    async makeCorsRequest(url, payload) {
        // Método 1: Intentar fetch directo con diferentes configuraciones
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(payload),
                signal: controller.signal,
                mode: 'cors',
                credentials: 'omit'
            });
            
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            console.log('🛑 CORS error con fetch directo:', error.message);
            
            // Método 2: Usar proxy CORS público
            try {
                const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(url);
                console.log('🔄 Intentando con proxy:', proxyUrl);
                
                const response = await fetch(proxyUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify(payload)
                });
                return response;
            } catch (proxyError) {
                console.log('🛑 Proxy también falló:', proxyError.message);
                
                // Método 3: Simular respuesta para desarrollo
                return this.simulateN8NResponse(payload.message, this.currentAssistant);
            }
        }
    }

    // Simular respuestas realistas para cada asistente
    async simulateN8NResponse(message, assistantKey) {
        console.log('🎭 Simulando respuesta para:', assistantKey, '- Mensaje:', message);
        
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
        
        const responses = {
            'personal': {
                'default': {
                    response: `👤 **Asistente Personal**\n\nHe procesado tu solicitud: "${message}"\n\nPuedo ayudarte con:\n• 📅 Gestión de agenda y recordatorios\n• 🗂️ Organización de tareas\n• ⏰ Planificación diaria/semanal\n• 📝 Listas y notas importantes\n\n¿En qué aspecto específico necesitas ayuda?`,
                    buttons: ["Agendar recordatorio", "Organizar tareas", "Planificar semana", "Crear lista"]
                }
            },
            'director': {
                'default': {
                    response: `💼 **Director de Empresa**\n\nHe analizado tu consulta: "${message}"\n\nÁreas de asistencia ejecutiva:\n• 📊 Análisis de métricas y KPI\n• 📈 Informes de rendimiento\n• 🎯 Toma de decisiones estratégicas\n• 📋 Gestión empresarial\n\n¿Qué información específica necesitas?`,
                    buttons: ["Ver métricas", "Generar informe", "Análisis estratégico", "Dashboard"]
                }
            },
            'ecommerce': {
                'buscar laptop': {
                    response: `🔍 **ENCONTRÉ 2 LAPTOPS**\n\n💻 **Dell XPS 13 Plus**\n💰 $1299 ~~$1528~~ **15% OFF**\n⭐ 4.7/5 | 🚚 Envío Gratis\n⚡ Intel i7, 16GB RAM, 512GB SSD\n\n💻 **MacBook Pro 14**\n💰 $1999 ~~$2222~~ **10% OFF**\n⭐ 4.8/5 | 🚚 Envío Gratis\n⚡ Chip M2, 16GB RAM, 512GB SSD\n\n💡 *¿Te interesa algún modelo?*`,
                    buttons: ["🛒 Comprar Dell", "🛒 Comprar MacBook", "🔍 Comparar", "💳 Financiación"]
                },
                'buscar productos': {
                    response: `🔍 **CATÁLOGO DE PRODUCTOS**\n\n💻 **Laptops** (3 modelos)\n📱 **Smartphones** (2 modelos)\n🎧 **Audio** (2 modelos)\n⌚ **Wearables** (1 modelo)\n\n💡 *¿Qué categoría te interesa?*`,
                    buttons: ["💻 Ver Laptops", "📱 Ver Smartphones", "🎧 Ver Audio", "🔍 Todos"]
                },
                'default': {
                    response: `🛍️ **Asistente eCommerce**\n\nConsulta: "${message}"\n\nPuedo ayudarte con:\n• 🔍 Búsqueda de productos\n• 🛒 Gestión de carrito\n• 🚚 Seguimiento de pedidos\n• 🎯 Ofertas y descuentos\n• 💳 Proceso de compra\n\n¿En qué puedo asistirte específicamente?`,
                    buttons: ["🔍 Buscar productos", "🛒 Mi carrito", "🚚 Tracking", "🎯 Ofertas"]
                }
            },
            'desarrollador': {
                'default': {
                    response: `👨‍💻 **Christopher Rodríguez**\n\nHe recibido tu mensaje: "${message}"\n\nServicios de desarrollo:\n• 🤖 Agentes conversacionales IA\n• 🛒 Integración Ecommerce\n• 🔌 APIs y Webhooks\n• 📊 Dashboards Analytics\n• 🚚 Sistemas de logística\n\n¿En qué proyecto trabajas?`,
                    buttons: ["💬 WhatsApp", "📅 Reunión", "📧 Email", "🔗 Portfolio"]
                }
            }
        };

        const assistantResponses = responses[assistantKey] || responses['desarrollador'];
        const lowerMessage = message.toLowerCase();
        
        let responseData = assistantResponses['default'];
        
        // Buscar respuesta específica por palabra clave
        for (const [key, value] of Object.entries(assistantResponses)) {
            if (key !== 'default' && lowerMessage.includes(key)) {
                responseData = value;
                break;
            }
        }

        return {
            ok: true,
            status: 200,
            json: async () => responseData
        };
    }

    showQuickReplies(options) {
        const messagesContainer = document.getElementById('messagesContainer');
        let quickRepliesHTML = '<div class="quick-replies">';
        
        options.forEach(option => {
            quickRepliesHTML += `<div class="quick-reply">${option}</div>`;
        });
        
        quickRepliesHTML += '</div>';
        messagesContainer.innerHTML += quickRepliesHTML;
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('messagesContainer');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    getFallbackResponse(assistant, error, originalMessage) {
        const fallbackResponses = {
            'personal': `👤 **Asistente Personal - Modo Simulación**\n\nTu mensaje: "${originalMessage}"\n\n💡 *Puedo ayudarte con organización de tareas, recordatorios y gestión de agenda.*`,
            'director': `💼 **Director - Modo Simulación**\n\nConsulta: "${originalMessage}"\n\n📊 *Puedo asistirte con análisis de negocio, informes y gestión empresarial.*`,
            'ecommerce': `🛍️ **eCommerce - Modo Simulación**\n\nConsulta: "${originalMessage}"\n\n🔍 *Prueba con: "buscar laptop", "ver carrito", "ofertas"*`,
            'desarrollador': `👨‍💻 **Christopher - Modo Simulación**\n\nMensaje: "${originalMessage}"\n\n💼 *Servicios: desarrollo web, APIs, automatizaciones n8n*`
        };

        return fallbackResponses[assistant] || 
            `🤖 **Modo Desarrollo**\n\n"${originalMessage}"\n\n🔧 *En producción conectaría con ${ASSISTANTS[assistant].name}*`;
    }

    loadConversationHistory(assistantKey) {
        const messagesContainer = document.getElementById('messagesContainer');
        messagesContainer.innerHTML = '';
        
        this.conversationHistory[assistantKey].forEach(msg => {
            this.addMessageToChat(msg.text, msg.isSent);
        });
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.whatsappApp = new WhatsAppApp();
    window.whatsappApp.initialize();
});