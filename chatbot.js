/**
 * ZoloBot Widget Simulator Engine - Highly Configurable AI Simulation
 * Handles local natural language parsing, stateful flows, and custom events.
 */

class ZoloBotEngine {
    constructor(widgetId) {
        this.widgetEl = document.getElementById(widgetId);
        this.messagesContainer = this.widgetEl.querySelector('.zolo-chat-messages');
        this.inputEl = this.widgetEl.querySelector('#widget-input');
        this.sendBtn = this.widgetEl.querySelector('#widget-send-btn');
        this.chipsContainer = this.widgetEl.querySelector('#widget-quick-chips');
        this.resetBtn = this.widgetEl.querySelector('#widget-reset-chat');
        
        // Configuration State
        this.config = {
            name: "ZoloBot",
            statusText: "AI Assistant",
            welcomeMessage: "Hello! How can I assist your business today?",
            phone: "+1 (555) 019-2831",
            hours: "Mon-Fri: 8:00 AM - 6:00 PM",
            services: [],
            faqs: [],
            accentColor: "#6366f1",
            themeMode: "dark"
        };

        // Chat flow states: 'idle', 'booking_service', 'booking_date', 'booking_name', 'booking_contact'
        this.flowState = 'idle';
        this.bookingData = {
            service: '',
            date: '',
            name: '',
            contact: ''
        };

        this.initListeners();
    }

    /**
     * Initializes core config state and re-renders layout
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        
        // Apply CSS Variables to widget
        this.widgetEl.style.setProperty('--widget-primary', this.config.accentColor);
        if (this.config.headerBg) {
            this.widgetEl.style.setProperty('--widget-header-bg', this.config.headerBg);
        }
        
        // Sync DOM texts
        this.widgetEl.querySelector('#widget-name').textContent = this.config.name;
        this.widgetEl.querySelector('#widget-subtext').textContent = this.config.statusText;
        this.widgetEl.setAttribute('data-theme-mode', this.config.themeMode);

        // If newly updated, trigger re-welcome if chat is empty
        if (this.messagesContainer.children.length === 0) {
            this.resetChat();
        } else {
            this.renderQuickChips();
        }
    }

    initListeners() {
        // Send button trigger
        this.sendBtn.addEventListener('click', () => this.handleUserSubmit());
        
        // Input enter key trigger
        this.inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey && this.inputEl.value.trim() !== '') {
                e.preventDefault();
                this.handleUserSubmit();
            }
        });

        // Toggle send button state on input change
        this.inputEl.addEventListener('input', () => {
            this.sendBtn.disabled = this.inputEl.value.trim() === '';
        });

        // Reset chat trigger
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.resetChat());
        }
    }

    /**
     * Resets conversation to original welcome state
     */
    resetChat() {
        this.messagesContainer.innerHTML = '';
        this.flowState = 'idle';
        this.bookingData = { service: '', date: '', name: '', contact: '' };
        
        this.showTypingIndicator();
        setTimeout(() => {
            this.hideTypingIndicator();
            this.addBotMessage(this.config.welcomeMessage);
            this.renderQuickChips();
        }, 800);
    }

    /**
     * Render quick-reply option chips depending on state
     */
    renderQuickChips() {
        this.chipsContainer.innerHTML = '';
        
        if (this.flowState === 'idle') {
            // Service Pricing chip
            if (this.config.services && this.config.services.length > 0) {
                this.addChip("🏷️ Services & Rates", "services");
            }
            // Online Booking chip
            this.addChip("📅 Book Appointment", "book");
            
            // Render top 2 customizable FAQs as chips
            if (this.config.faqs) {
                this.config.faqs.slice(0, 2).forEach((faq, index) => {
                    if (faq.question) {
                        this.addChip(`❓ ${faq.question}`, `faq_${index}`);
                    }
                });
            }
            
            this.addChip("⏰ Working Hours", "hours");
            this.addChip("📞 Call Us", "call");
        } else if (this.flowState === 'booking_service') {
            // Render service options as clickable chips
            if (this.config.services) {
                this.config.services.forEach(service => {
                    if (service.name) {
                        this.addChip(service.name, `select_service_${service.name}`);
                    }
                });
            }
            this.addChip("❌ Cancel Booking", "cancel_booking");
        } else if (this.flowState === 'booking_date') {
            this.addChip("⏰ Today", "select_date_Today");
            this.addChip("📅 Tomorrow", "select_date_Tomorrow");
            this.addChip("❌ Cancel", "cancel_booking");
        } else {
            // Inside text entry stages (name, phone)
            this.addChip("❌ Cancel Booking", "cancel_booking");
        }
    }

    addChip(label, actionCode) {
        const btn = document.createElement('button');
        btn.className = 'chip-btn';
        btn.textContent = label;
        btn.addEventListener('click', () => this.handleChipClick(label, actionCode));
        this.chipsContainer.appendChild(btn);
    }

    /**
     * Handles clicking on floating reply chips
     */
    handleChipClick(label, actionCode) {
        this.addUserMessage(label);
        this.showTypingIndicator();

        setTimeout(() => {
            this.hideTypingIndicator();
            
            if (actionCode === 'services') {
                this.handlePricingInquiry();
            } else if (actionCode === 'book') {
                this.startBookingFlow();
            } else if (actionCode === 'hours') {
                this.addBotMessage(`Our business operating hours are:<br><strong>${this.config.hours}</strong>`);
                this.renderQuickChips();
            } else if (actionCode === 'call') {
                this.addBotMessage(`You can call our direct line at:<br><a href="tel:${this.config.phone}" style="color: var(--widget-primary); font-weight:700;">${this.config.phone}</a>. We look forward to hearing from you!`);
                this.renderQuickChips();
            } else if (actionCode === 'cancel_booking') {
                this.addBotMessage("Booking cancelled. Is there anything else I can assist you with?");
                this.flowState = 'idle';
                this.renderQuickChips();
            } else if (actionCode.startsWith('faq_')) {
                const index = parseInt(actionCode.split('_')[1]);
                const faq = this.config.faqs[index];
                if (faq) {
                    this.addBotMessage(faq.answer || "That's a great question, let me double check that with our staff!");
                }
                this.renderQuickChips();
            } else if (actionCode.startsWith('select_service_')) {
                const sName = actionCode.replace('select_service_', '');
                this.bookingData.service = sName;
                this.flowState = 'booking_date';
                this.addBotMessage(`Excellent choice! What **date and time** would work best for your **${sName}** appointment? (e.g. Tomorrow at 2 PM, or enter custom date)`);
                this.renderQuickChips();
            } else if (actionCode.startsWith('select_date_')) {
                const dateVal = actionCode.replace('select_date_', '');
                this.bookingData.date = dateVal;
                this.flowState = 'booking_name';
                this.addBotMessage("Got it! Under what **full name** should we register this booking?");
                this.renderQuickChips();
            }
        }, 700);
    }

    /**
     * Process general text inputs from user
     */
    handleUserSubmit() {
        const text = this.inputEl.value.trim();
        if (text === '') return;

        this.inputEl.value = '';
        this.sendBtn.disabled = true;
        this.addUserMessage(text);
        this.showTypingIndicator();

        setTimeout(() => {
            this.hideTypingIndicator();
            this.processMessageRouting(text);
        }, 900);
    }

    /**
     * AI-Routing Engine: Resolves user text based on flow state or keyword rules
     */
    processMessageRouting(text) {
        const lowerText = text.toLowerCase();

        // 1. IF inside sequential lead flow, capture text input
        if (this.flowState === 'booking_service') {
            this.bookingData.service = text;
            this.flowState = 'booking_date';
            this.addBotMessage(`Great, booking **${text}**. What **date and time** would work best for you?`);
            this.renderQuickChips();
            return;
        }
        
        if (this.flowState === 'booking_date') {
            this.bookingData.date = text;
            this.flowState = 'booking_name';
            this.addBotMessage("Perfect! Under what **full name** should we reserve this appointment?");
            this.renderQuickChips();
            return;
        }

        if (this.flowState === 'booking_name') {
            this.bookingData.name = text;
            this.flowState = 'booking_contact';
            this.addBotMessage(`Thanks, ${text}! Lastly, what is your **phone number or email** so our team can send a quick confirmation code?`);
            this.renderQuickChips();
            return;
        }

        if (this.flowState === 'booking_contact') {
            this.bookingData.contact = text;
            this.finalizeBooking();
            return;
        }

        // 2. ELSE, process standard keyword matching (Semantic Router)
        // General Booking
        if (this.matchesAny(lowerText, ['book', 'appointment', 'schedule', 'reserve', 'hire', 'slot', 'visit'])) {
            this.startBookingFlow();
            return;
        }

        // Pricing / Services
        if (this.matchesAny(lowerText, ['price', 'rate', 'cost', 'pricing', 'service', 'catalog', 'charge', 'fee', 'menu'])) {
            this.handlePricingInquiry();
            return;
        }

        // Working Hours
        if (this.matchesAny(lowerText, ['hour', 'time', 'open', 'close', 'schedule', 'day', 'operating', 'weekend'])) {
            this.addBotMessage(`We are open for business during the following hours:<br><strong>${this.config.hours}</strong>`);
            this.renderQuickChips();
            return;
        }

        // Contact Info
        if (this.matchesAny(lowerText, ['contact', 'call', 'phone', 'number', 'email', 'reach', 'address', 'location'])) {
            this.addBotMessage(`You can contact us via:<br>📞 **Phone**: <a href="tel:${this.config.phone}" style="color:var(--widget-primary);">${this.config.phone}</a><br>📧 **Support Open Hours**: ${this.config.hours}`);
            this.renderQuickChips();
            return;
        }

        // Hello Greetings
        if (this.matchesAny(lowerText, ['hi', 'hello', 'hey', 'sup', 'greetings', 'yo', 'start'])) {
            this.addBotMessage(`Hello! Welcome to our assistant. How can I help you today? You can ask about our service catalog, booking an appointment, operating hours, or FAQs!`);
            this.renderQuickChips();
            return;
        }

        // Check if query matches any user customized FAQs
        if (this.config.faqs && this.config.faqs.length > 0) {
            for (let faq of this.config.faqs) {
                if (faq.question && this.fuzzyMatch(lowerText, faq.question.toLowerCase())) {
                    this.addBotMessage(faq.answer);
                    this.renderQuickChips();
                    return;
                }
            }
        }

        // Default Fallback response tailored by Industry Persona
        this.triggerDefaultFallback(lowerText);
    }

    /**
     * Start Appointment Booking Sequence
     */
    startBookingFlow() {
        this.flowState = 'booking_service';
        this.bookingData = { service: '', date: '', name: '', contact: '' };
        
        if (this.config.services && this.config.services.length > 0) {
            this.addBotMessage("I'd be happy to schedule an appointment for you! Please **select a service** from the options below or type it in:");
        } else {
            this.addBotMessage("I'd be happy to schedule an appointment! What **service** are you looking to book today?");
        }
        this.renderQuickChips();
    }

    /**
     * Handle Pricing Inquiry
     */
    handlePricingInquiry() {
        if (!this.config.services || this.config.services.length === 0) {
            this.addBotMessage("We offer high-quality tailored services! Please contact us directly at " + this.config.phone + " to get a customized estimate.");
            this.renderQuickChips();
            return;
        }

        let reply = "Here is our standard **service and pricing menu**:<br><ul style='padding-left:1.25rem; margin: 0.5rem 0;'>";
        this.config.services.forEach(service => {
            if (service.name) {
                reply += `<li style='margin-bottom:0.35rem;'><strong>${service.name}</strong>: <span style='color:var(--color-success,#10b981); font-weight:700;'>${service.price}</span></li>`;
            }
        });
        reply += "</ul>Would you like me to book an appointment for any of these?";
        this.addBotMessage(reply);
        this.renderQuickChips();
    }

    /**
     * Finalize Lead captures and dispatch Event to Parent dashboard
     */
    finalizeBooking() {
        this.flowState = 'idle';
        
        this.addBotMessage(`🎉 **Booking Confirmed!**<br>Thank you, **${this.bookingData.name}**. We have scheduled your appointment for **${this.bookingData.service}** on **${this.bookingData.date}**.<br><br>Our team will reach out shortly at **${this.bookingData.contact}** to coordinate any final details. Have a fantastic day!`);
        
        // Dispatch Custom Event so Dashboard app.js can capture the lead in CRM
        const event = new CustomEvent('zolo_lead_captured', {
            detail: {
                name: this.bookingData.name,
                service: this.bookingData.service,
                date: this.bookingData.date,
                contact: this.bookingData.contact,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: 'booked'
            }
        });
        document.dispatchEvent(event);

        this.renderQuickChips();
    }

    /**
     * Dynamic Industry-Optimized Default Fallbacks
     */
    triggerDefaultFallback(inputText) {
        let fallback = "I'm not entirely sure about that specific inquiry, but I'd love to help you find out! Would you like to check our services pricing or book an appointment?";
        
        // Custom Persona tweaks
        const nameLower = this.config.name.toLowerCase();
        if (nameLower.includes('pipey') || nameLower.includes('plumber')) {
            fallback = "I'm a plumbing expert assistant. If you are experiencing an active emergency (like a pipe leak or clogged drain), please select **📅 Book Appointment** immediately or call us at " + this.config.phone + " so we can dispatch a plumber to your address!";
        } else if (nameLower.includes('ava') || nameLower.includes('care') || nameLower.includes('doctor')) {
            fallback = "As your medical care assistant, I want to ensure you get accurate information. For custom symptoms, prescriptions, or urgent health concerns, please book a consultation or contact our medical desk directly at " + this.config.phone + ". Please call 911 for emergencies.";
        } else if (nameLower.includes('dentist') || nameLower.includes('dental')) {
            fallback = "Our dental clinical team can certainly help with that! For appointments, pricing on cleaning or teeth whitening, please book directly in chat or reach us at " + this.config.phone + ".";
        } else if (nameLower.includes('salon') || nameLower.includes('hair') || nameLower.includes('gloss')) {
            fallback = "Ooh, that sounds fabulous! 💅 For specific cuts, hair coloring services, or custom beauty packages, you can book a slot right now, or call our receptionist desk at " + this.config.phone + "!";
        }

        this.addBotMessage(fallback);
        this.renderQuickChips();
    }

    /* Helper Utilities */
    matchesAny(text, keywords) {
        return keywords.some(keyword => text.includes(keyword));
    }

    fuzzyMatch(text, question) {
        // Simple helper: check if question is contained in text or vice-versa
        return text.includes(question) || question.includes(text) || 
               (text.split(' ').filter(word => word.length > 3 && question.includes(word)).length > 0);
    }

    addUserMessage(text) {
        const msgRow = document.createElement('div');
        msgRow.className = 'chat-msg-row user';
        msgRow.innerHTML = `<div class="msg-bubble">${this.escapeHTML(text)}</div>`;
        this.messagesContainer.appendChild(msgRow);
        this.scrollToBottom();
    }

    addBotMessage(htmlContent) {
        const msgRow = document.createElement('div');
        msgRow.className = 'chat-msg-row bot';
        msgRow.innerHTML = `<div class="msg-bubble">${htmlContent}</div>`;
        this.messagesContainer.appendChild(msgRow);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'chat-msg-row bot typing-indicator-wrapper';
        indicator.id = 'zolo-typing-indicator';
        indicator.innerHTML = `
            <div class="typing-bubble">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        `;
        this.messagesContainer.appendChild(indicator);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const indicator = this.messagesContainer.querySelector('#zolo-typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    escapeHTML(text) {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }
}

// Global hook
window.ZoloBotEngine = ZoloBotEngine;
