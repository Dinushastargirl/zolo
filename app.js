/**
 * ZoloBot Main Dashboard Application Controller
 * Manages configuration presets, state syncing, dynamic list creation, and CRM syncing.
 */

// Core Preset Data Store
const INDUSTRY_PRESETS = {
    base: {
        name: "ZoloBot",
        statusText: "AI Business Assistant",
        welcomeMessage: "Hi there! I am your AI-powered helper. How can I assist you with our services, bookings, or details today?",
        accentColor: "#6366f1",
        phone: "+1 (555) 019-2831",
        hours: "Mon-Fri: 8:00 AM - 6:00 PM",
        services: [
            { name: "General Consultation", price: "$50" },
            { name: "Premium Support", price: "$120/hr" },
            { name: "Initial Site Audit", price: "FREE" }
        ],
        faqs: [
            { question: "Do you offer refunds?", answer: "Yes, we offer a 30-day money-back guarantee on all our consultation and service audits if you are not fully satisfied!" },
            { question: "Where are you located?", answer: "We operate remotely worldwide, with our core engineering headquarters in San Francisco, California." }
        ]
    },
    plumber: {
        name: "Pipey (Emergency)",
        statusText: "On-Call Plumber Assistant",
        welcomeMessage: "🚨 Got a leak, clog, or burst pipe? I'm Pipey, your emergency plumber bot! Tell me what's wrong, check our transparent pricing, or book an urgent service call-out instantly below.",
        accentColor: "#1e40af",
        phone: "+1 (800) 555-PLUM",
        hours: "24/7 Emergency Services Available",
        services: [
            { name: "Emergency Pipe Leak Repair", price: "$180" },
            { name: "Clogged Drain Jetting", price: "$145" },
            { name: "Water Heater Inspection", price: "$95" },
            { name: "Faucet & Toilet Replacement", price: "$120" }
        ],
        faqs: [
            { question: "Do you charge emergency rates?", answer: "Yes, call-outs after 8 PM have a flat $75 emergency dispatch fee, but we diagnose and patch leaks on the spot!" },
            { question: "Are your plumbers insured?", answer: "Absolutely! Every plumber we dispatch is fully licensed, background checked, and carries a $2M liability insurance policy." }
        ]
    },
    doctor: {
        name: "Dr. Ava (Care)",
        statusText: "Virtual Clinic Assistant",
        welcomeMessage: "Welcome to Valley Medical. 🩺 I'm Dr. Ava, your healthcare virtual companion. How can I help you book an appointment, view clinic hours, or answer general medical questions today?",
        accentColor: "#0d9488",
        phone: "+1 (555) 839-CARE",
        hours: "Mon-Sat: 7:30 AM - 7:00 PM",
        services: [
            { name: "General Checkup Consultation", price: "$65" },
            { name: "Telehealth Virtual Appointment", price: "$40" },
            { name: "Pediatric Wellness Exam", price: "$80" },
            { name: "Annual Bloodwork Panel", price: "$110" }
        ],
        faqs: [
            { question: "Do you accept insurance?", answer: "We accept all major PPO insurance providers including Blue Cross, Aetna, Cigna, and UnitedHealth. We do not accept HMO plans at this time." },
            { question: "What is your cancellation policy?", answer: "Please cancel or reschedule appointments at least 24 hours in advance to avoid a standard $25 late cancellation fee." }
        ]
    },
    dentist: {
        name: "DentalBot",
        statusText: "BrightSmile AI Assistant",
        welcomeMessage: "Hi, ready to show off your brightest smile? 🦷 I'm DentalBot. Ask me about our modern dental procedures, dental cleaning, teeth whitening costs, or schedule your clinical checkup right here!",
        accentColor: "#0284c7",
        phone: "+1 (555) 919-SMILE",
        hours: "Mon-Fri: 8:00 AM - 5:00 PM",
        services: [
            { name: "Teeth Cleaning & Polish", price: "$75" },
            { name: "New Patient Comprehensive Exam", price: "$99" },
            { name: "Laser Teeth Whitening Special", price: "$240" },
            { name: "Wisdom Teeth Consultation", price: "FREE" }
        ],
        faqs: [
            { question: "Does dental whitening hurt?", answer: "Not with our state-of-the-art cool laser technology! We apply a desensitizing gel beforehand, making it virtually pain-free for 98% of patients." },
            { question: "Do you offer financing?", answer: "Yes! We offer 0% APR monthly financing plans up to 12 months via CareCredit for major procedures like crowns, implants, or aligners." }
        ]
    },
    salon: {
        name: "Gloss & Glam Bot",
        statusText: "Beauty Salon Concierge",
        welcomeMessage: "Hey gorgeous! ✨ Welcome to Gloss & Glam Salon. I can assist you with booking haircuts, stunning coloring sessions, nail treatments, or detailing our luxury stylist packages!",
        accentColor: "#db2777",
        phone: "+1 (555) 281-GLAM",
        hours: "Tue-Sun: 9:00 AM - 8:00 PM",
        services: [
            { name: "Designer Cut & Blow-Dry", price: "$85" },
            { name: "Full Balayage & Hair Treatment", price: "$195" },
            { name: "Spa Pedicure & Gel Manicure", price: "$65" },
            { name: "Bridal Styling Consultation", price: "$120" }
        ],
        faqs: [
            { question: "Can I request a specific stylist?", answer: "Of course! When booking, let us know your preferred stylist in the chat notes. Our Master Stylists booking fills up 1-2 weeks in advance." },
            { question: "Do you accept walk-ins?", answer: "We love walk-ins! However, slots are subject to daily availability, so booking online is highly recommended to secure your preferred stylist." }
        ]
    }
};

class DashboardApp {
    constructor() {
        // Init Chatbot Engine
        this.botEngine = new ZoloBotEngine('simulated-chat-widget');
        this.activePreset = 'base';
        
        // Leads Array
        this.leads = this.loadLeadsFromStorage();

        this.initDOMElements();
        this.initListeners();
        
        // Load initial base template state
        this.loadPreset('base');
        this.renderLeadsList();
    }

    initDOMElements() {
        // Configuration Inputs
        this.botNameInput = document.getElementById('bot-name');
        this.botSubtextInput = document.getElementById('bot-subtext');
        this.botGreetingInput = document.getElementById('bot-greeting');
        this.colorPrimaryInput = document.getElementById('color-primary');
        this.colorHeaderInput = document.getElementById('color-header');
        this.hexPrimarySpan = document.getElementById('hex-primary');
        this.hexHeaderSpan = document.getElementById('hex-header');
        this.bizPhoneInput = document.getElementById('biz-phone');
        this.bizHoursInput = document.getElementById('biz-hours');
        
        // Lists
        this.servicesListEl = document.getElementById('services-list');
        this.faqsListEl = document.getElementById('faqs-list');
        
        // Action buttons
        this.btnAddServiceBtn = document.getElementById('btn-add-service');
        this.btnAddFaqBtn = document.getElementById('btn-add-faq');
        this.btnResetBtn = document.getElementById('btn-reset');
        this.btnExportBtn = document.getElementById('btn-export');
        this.btnClearLeadsBtn = document.getElementById('btn-clear-leads');
        
        // Preset pills
        this.presetPills = document.querySelectorAll('.preset-pill');
        
        // Tabs
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // CRM Stats
        this.leadsCountBadge = document.getElementById('leads-count');
        this.leadsTotalStat = document.getElementById('stat-total');
        this.leadsBookedStat = document.getElementById('stat-booked');
        this.leadsEmptyEl = document.getElementById('leads-empty');
        this.leadsListEl = document.getElementById('leads-list');
        
        // Modal & Export
        this.exportModal = document.getElementById('export-modal');
        this.btnCloseModal = document.getElementById('btn-close-modal');
        this.btnModalCancel = document.getElementById('btn-modal-cancel');
        this.btnCopyCode = document.getElementById('btn-copy-code');
        this.codeSnippetEl = document.getElementById('code-snippet');
        this.exportCards = document.querySelectorAll('.export-option-card');
        this.btnDownloadBundle = document.getElementById('btn-download-bundle');
    }

    initListeners() {
        // Preset selection
        this.presetPills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                this.presetPills.forEach(p => p.classList.remove('active'));
                const btn = e.currentTarget;
                btn.classList.add('active');
                
                const presetKey = btn.getAttribute('data-preset');
                this.loadPreset(presetKey);
            });
        });

        // Config Form Live Synced listeners
        const syncInputs = [this.botNameInput, this.botSubtextInput, this.botGreetingInput, this.bizPhoneInput, this.bizHoursInput];
        syncInputs.forEach(input => {
            input.addEventListener('input', () => this.syncFormToChatbot());
        });

        // Color Picker specific listeners
        this.colorPrimaryInput.addEventListener('input', (e) => {
            this.hexPrimarySpan.textContent = e.target.value.toUpperCase();
            this.syncFormToChatbot();
        });
        
        this.colorHeaderInput.addEventListener('input', (e) => {
            this.hexHeaderSpan.textContent = e.target.value.toUpperCase();
            this.syncFormToChatbot();
        });

        // Theme dark/light mode toggle
        const themeToggleButtons = document.querySelectorAll('.toggle-btn');
        themeToggleButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                themeToggleButtons.forEach(b => b.classList.remove('active'));
                const tBtn = e.currentTarget;
                tBtn.classList.add('active');
                this.syncFormToChatbot();
            });
        });

        // Add dynamic row buttons
        this.btnAddServiceBtn.addEventListener('click', () => this.addNewServiceRow());
        this.btnAddFaqBtn.addEventListener('click', () => this.addNewFaqRow());

        // Tab switches
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.tabBtns.forEach(b => b.classList.remove('active'));
                this.tabContents.forEach(c => c.classList.remove('active'));
                
                const tBtn = e.currentTarget;
                tBtn.classList.add('active');
                const tabId = tBtn.getAttribute('data-tab');
                document.getElementById(`tab-${tabId}`).classList.add('active');
            });
        });

        // Reset configuration to active preset state
        this.btnResetBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to reset all configurations to the original industry template?")) {
                this.loadPreset(this.activePreset);
            }
        });

        // Modal triggers
        this.btnExportBtn.addEventListener('click', () => this.openExportModal());
        this.btnCloseModal.addEventListener('click', () => this.closeExportModal());
        this.btnModalCancel.addEventListener('click', () => this.closeExportModal());
        
        // Export tab selections inside modal
        this.exportCards.forEach(card => {
            card.addEventListener('click', (e) => {
                this.exportCards.forEach(c => c.classList.remove('active'));
                const chosen = e.currentTarget;
                chosen.classList.add('active');
                this.updateExportCodeView(chosen.getAttribute('data-export-type'));
            });
        });

        // Copy Code Trigger
        this.btnCopyCode.addEventListener('click', () => this.copyCodeToClipboard());

        // Download Standalone Package Trigger
        this.btnDownloadBundle.addEventListener('click', () => this.downloadStandalonePackage());

        // CRM lead clearance
        this.btnClearLeadsBtn.addEventListener('click', () => {
            if (confirm("Clear all captured leads from the local inbox database?")) {
                this.leads = [];
                this.saveLeadsToStorage();
                this.renderLeadsList();
            }
        });

        // Global custom event listener for Captured Leads inside the Chat Preview!
        document.addEventListener('zolo_lead_captured', (e) => {
            this.handleNewLeadArrival(e.detail);
        });
    }

    /**
     * Loads full dataset of an industry preset into customizer inputs
     */
    loadPreset(presetKey) {
        this.activePreset = presetKey;
        const data = INDUSTRY_PRESETS[presetKey];
        if (!data) return;

        // Populate fields
        this.botNameInput.value = data.name;
        this.botSubtextInput.value = data.statusText;
        this.botGreetingInput.value = data.welcomeMessage;
        this.colorPrimaryInput.value = data.accentColor;
        this.hexPrimarySpan.textContent = data.accentColor.toUpperCase();
        this.bizPhoneInput.value = data.phone;
        this.bizHoursInput.value = data.hours;

        // Custom theme header default matches dark design
        const headerDefault = presetKey === 'base' ? '#1e1e2e' : '#111122';
        this.colorHeaderInput.value = headerDefault;
        this.hexHeaderSpan.textContent = headerDefault.toUpperCase();

        // Render Services Lists
        this.servicesListEl.innerHTML = '';
        data.services.forEach(svc => this.addNewServiceRow(svc.name, svc.price));

        // Render FAQ lists
        this.faqsListEl.innerHTML = '';
        data.faqs.forEach(faq => this.addNewFaqRow(faq.question, faq.answer));

        // Sync to Chatbot Viewport immediately
        this.syncFormToChatbot();
        
        // Force bot engine to restart chat fully
        this.botEngine.resetChat();
    }

    /**
     * Sync forms inputs + dynamic lists + colors to the chatbot live view
     */
    syncFormToChatbot() {
        // Collect services
        const services = [];
        this.servicesListEl.querySelectorAll('.row-item').forEach(row => {
            const name = row.querySelector('.service-name').value.trim();
            const price = row.querySelector('.service-price').value.trim();
            if (name) services.push({ name, price });
        });

        // Collect FAQs
        const faqs = [];
        this.faqsListEl.querySelectorAll('.row-item').forEach(row => {
            const question = row.querySelector('.faq-question').value.trim();
            const answer = row.querySelector('.faq-answer').value.trim();
            if (question) faqs.push({ question, answer });
        });

        // Active Chat window theme (dark vs light theme selection)
        const activeThemeBtn = document.querySelector('.toggle-btn.active');
        const themeMode = activeThemeBtn ? activeThemeBtn.getAttribute('data-theme-mode') : 'dark';

        const config = {
            name: this.botNameInput.value,
            statusText: this.botSubtextInput.value,
            welcomeMessage: this.botGreetingInput.value,
            accentColor: this.colorPrimaryInput.value,
            headerBg: this.colorHeaderInput.value,
            phone: this.bizPhoneInput.value,
            hours: this.bizHoursInput.value,
            services: services,
            faqs: faqs,
            themeMode: themeMode
        };

        this.botEngine.updateConfig(config);
    }

    /**
     * Dynamic Service Rows Manager
     */
    addNewServiceRow(name = '', price = '') {
        const row = document.createElement('div');
        row.className = 'row-item';
        row.innerHTML = `
            <div class="item-details">
                <i data-lucide="tag" style="width:14px; height:14px; color:var(--text-muted); align-self:center;"></i>
                <input type="text" class="service-name" placeholder="Service title (e.g. Wash)" value="${name}">
                <input type="text" class="service-price" placeholder="Price" value="${price}">
            </div>
            <button class="btn-row-delete" title="Delete Service">
                <i data-lucide="trash-2"></i>
            </button>
        `;

        // Delete Row Hook
        row.querySelector('.btn-row-delete').addEventListener('click', () => {
            row.style.animation = 'slideInRight 0.25s reverse ease-out';
            setTimeout(() => {
                row.remove();
                this.syncFormToChatbot();
            }, 200);
        });

        // Listen for input changes inside rows to trigger live updates in chatbot preview
        row.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => this.syncFormToChatbot());
        });

        this.servicesListEl.appendChild(row);
        lucide.createIcons({ attrs: { class: 'lucide-custom' } });
        
        this.syncFormToChatbot();
    }

    /**
     * Dynamic FAQ Rows Manager
     */
    addNewFaqRow(question = '', answer = '') {
        const row = document.createElement('div');
        row.className = 'row-item';
        row.style.flexDirection = 'column';
        row.style.alignItems = 'stretch';
        row.innerHTML = `
            <div class="item-details" style="display:flex; flex-direction:column; gap:0.35rem;">
                <div style="display:flex; gap:0.5rem; align-items:center;">
                    <i data-lucide="help-circle" style="width:14px; height:14px; color:var(--color-primary);"></i>
                    <input type="text" class="faq-question" style="font-weight:600;" placeholder="Question details..." value="${question}">
                </div>
                <div style="display:flex; gap:0.5rem; align-items:center; padding-left: 1.15rem;">
                    <input type="text" class="faq-answer" placeholder="Bot response details..." value="${answer}">
                </div>
            </div>
            <button class="btn-row-delete" style="position:absolute; right:10px; top:10px;" title="Delete FAQ">
                <i data-lucide="trash-2"></i>
            </button>
        `;

        // Delete Row Hook
        row.querySelector('.btn-row-delete').addEventListener('click', () => {
            row.style.animation = 'slideInRight 0.25s reverse ease-out';
            setTimeout(() => {
                row.remove();
                this.syncFormToChatbot();
            }, 200);
        });

        // Listen for updates
        row.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => this.syncFormToChatbot());
        });

        this.faqsListEl.appendChild(row);
        lucide.createIcons();
        
        this.syncFormToChatbot();
    }

    /**
     * Leads CRM Handlers
     */
    handleNewLeadArrival(leadData) {
        // Sound and visuals
        this.playCaptureSound();
        
        // Push lead
        this.leads.unshift(leadData); // Most recent first
        this.saveLeadsToStorage();
        this.renderLeadsList();

        // Visual flash indication on Leads Tab button to alert the user
        const leadsTabBtn = document.querySelector('.tab-btn[data-tab="leads"]');
        if (!leadsTabBtn.classList.contains('active')) {
            leadsTabBtn.style.animation = 'textglow 1s ease infinite alternate';
            setTimeout(() => {
                leadsTabBtn.style.animation = '';
            }, 4000);
        }
    }

    renderLeadsList() {
        // Sync stats counts
        const totalLeads = this.leads.length;
        const bookedCount = this.leads.filter(l => l.status === 'booked').length;

        this.leadsCountBadge.textContent = totalLeads;
        this.leadsTotalStat.textContent = totalLeads;
        this.leadsBookedStat.textContent = bookedCount;

        if (totalLeads === 0) {
            this.leadsEmptyEl.style.display = 'flex';
            this.leadsListEl.style.display = 'none';
            this.leadsListEl.innerHTML = '';
            return;
        }

        this.leadsEmptyEl.style.display = 'none';
        this.leadsListEl.style.display = 'flex';
        this.leadsListEl.innerHTML = '';

        this.leads.forEach((lead, index) => {
            const card = document.createElement('div');
            // Give the most recent lead a special success glow highlight
            card.className = index === 0 ? 'lead-card new-alert' : 'lead-card';
            
            card.innerHTML = `
                <div class="lead-card-header">
                    <div class="lead-info">
                        <h4>${this.escapeHTML(lead.name)}</h4>
                        <span>Captured at ${lead.timestamp || 'Just now'}</span>
                    </div>
                    <span class="status-badge ${lead.status || 'captured'}">${lead.status || 'captured'}</span>
                </div>
                
                <div class="lead-card-meta">
                    <div class="meta-item">
                        <i data-lucide="tag"></i>
                        <span>Service: <strong>${this.escapeHTML(lead.service)}</strong></span>
                    </div>
                    <div class="meta-item">
                        <i data-lucide="calendar"></i>
                        <span>Slot: <strong>${this.escapeHTML(lead.date)}</strong></span>
                    </div>
                    <div class="meta-item" style="grid-column: span 2; border-top: 1px dashed rgba(255,255,255,0.04); padding-top:0.35rem; margin-top:0.15rem;">
                        <i data-lucide="contact-2"></i>
                        <span>Details: <strong style="color:var(--color-info);">${this.escapeHTML(lead.contact)}</strong></span>
                    </div>
                </div>
            `;
            this.leadsListEl.appendChild(card);
        });

        // Render Lucide icons in generated cards
        lucide.createIcons();
    }

    playCaptureSound() {
        // Premium soft synth pop chime using Web Audio API (so we don't rely on external files!)
        try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            
            // Note 1
            let osc1 = context.createOscillator();
            let gain1 = context.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(523.25, context.currentTime); // C5
            gain1.gain.setValueAtTime(0.1, context.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
            osc1.connect(gain1);
            gain1.connect(context.destination);
            osc1.start();
            osc1.stop(context.currentTime + 0.3);

            // Note 2 slightly delayed
            setTimeout(() => {
                let osc2 = context.createOscillator();
                let gain2 = context.createGain();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(659.25, context.currentTime); // E5
                gain2.gain.setValueAtTime(0.1, context.currentTime);
                gain2.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.4);
                osc2.connect(gain2);
                gain2.connect(context.destination);
                osc2.start();
                osc2.stop(context.currentTime + 0.4);
            }, 100);

            // Note 3
            setTimeout(() => {
                let osc3 = context.createOscillator();
                let gain3 = context.createGain();
                osc3.type = 'sine';
                osc3.frequency.setValueAtTime(783.99, context.currentTime); // G5
                gain3.gain.setValueAtTime(0.12, context.currentTime);
                gain3.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);
                osc3.connect(gain3);
                gain3.connect(context.destination);
                osc3.start();
                osc3.stop(context.currentTime + 0.5);
            }, 200);

        } catch (err) {
            console.log('Audio Context block or error:', err);
        }
    }

    /**
     * Local storage lead persistence helpers
     */
    loadLeadsFromStorage() {
        try {
            const stored = localStorage.getItem('zolobot_leads');
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            return [];
        }
    }

    saveLeadsToStorage() {
        try {
            localStorage.setItem('zolobot_leads', JSON.stringify(this.leads));
        } catch (e) {
            console.error("Failed to save leads to storage", e);
        }
    }

    /**
     * Modal Export handlers
     */
    openExportModal() {
        this.updateExportCodeView('embed');
        this.exportCards.forEach(c => c.classList.remove('active'));
        document.querySelector('.export-option-card[data-export-type="embed"]').classList.add('active');
        
        this.exportModal.classList.add('active');
    }

    closeExportModal() {
        this.exportModal.classList.remove('active');
    }

    updateExportCodeView(exportType) {
        const services = [];
        this.servicesListEl.querySelectorAll('.row-item').forEach(row => {
            const name = row.querySelector('.service-name').value.trim();
            const price = row.querySelector('.service-price').value.trim();
            if (name) services.push({ name, price });
        });

        const configObj = {
            name: this.botNameInput.value,
            statusText: this.botSubtextInput.value,
            welcomeMessage: this.botGreetingInput.value,
            accentColor: this.colorPrimaryInput.value,
            headerBg: this.colorHeaderInput.value,
            phone: this.bizPhoneInput.value,
            hours: this.bizHoursInput.value,
            services: services
        };

        if (exportType === 'embed') {
            const embedHTML = `<!-- ZoloBot Premium Chatbot Integration Snippet -->
<link rel="stylesheet" href="https://cdn.zolobot.ai/v1/widget.css">
<script src="https://cdn.zolobot.ai/v1/widget.js" defer></script>
<script>
  window.addEventListener('DOMContentLoaded', () => {
    ZoloBotWidget.init({
      name: "${configObj.name}",
      statusText: "${configObj.statusText}",
      accentColor: "${configObj.accentColor}",
      headerBg: "${configObj.headerBg}",
      phone: "${configObj.phone}",
      hours: "${configObj.hours}",
      welcomeMessage: "${configObj.welcomeMessage.replace(/"/g, '\\"')}",
      services: ${JSON.stringify(configObj.services)}
    });
  });
</script>`;
            this.codeSnippetEl.textContent = embedHTML;
            document.querySelector('.embed-code-section span').textContent = "Paste this inside your website's <body> tags:";
        } else if (exportType === 'config') {
            this.codeSnippetEl.textContent = JSON.stringify(configObj, null, 2);
            document.querySelector('.embed-code-section span').textContent = "Save this configuration file as zolobot-config.json:";
        }
    }

    copyCodeToClipboard() {
        const textToCopy = this.codeSnippetEl.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const icon = document.getElementById('copy-icon');
            const label = document.getElementById('copy-text');
            
            icon.setAttribute('data-lucide', 'check');
            label.textContent = "Copied!";
            lucide.createIcons();
            
            setTimeout(() => {
                icon.setAttribute('data-lucide', 'copy');
                label.textContent = "Copy Code";
                lucide.createIcons();
            }, 2500);
        }).catch(err => {
            console.error('Failed to copy', err);
        });
    }

    /**
     * Standard client file bundle download simulation
     */
    downloadStandalonePackage() {
        const services = [];
        this.servicesListEl.querySelectorAll('.row-item').forEach(row => {
            const name = row.querySelector('.service-name').value.trim();
            const price = row.querySelector('.service-price').value.trim();
            if (name) services.push({ name, price });
        });

        const activeThemeBtn = document.querySelector('.toggle-btn.active');
        const themeMode = activeThemeBtn ? activeThemeBtn.getAttribute('data-theme-mode') : 'dark';

        const configObj = {
            name: this.botNameInput.value,
            statusText: this.botSubtextInput.value,
            welcomeMessage: this.botGreetingInput.value,
            accentColor: this.colorPrimaryInput.value,
            headerBg: this.colorHeaderInput.value,
            phone: this.bizPhoneInput.value,
            hours: this.bizHoursInput.value,
            services: services,
            themeMode: themeMode
        };

        const bundleHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${configObj.name} | Standalone Business Assistant</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet">
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        /* Standalone compact body wrapper */
        body { margin: 0; background: #000; height: 100vh; display: flex; align-items: center; justify-content: center; }
        .wrapper { width: 400px; height: 600px; border-radius: 1.5rem; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
    </style>
    <!-- Embedded Chat styles (Equivalent to chatbot.css) -->
    <link rel="stylesheet" href="https://raw.githack.com/aurum/zolobot/main/chatbot.css">
</head>
<body>
    <div class="wrapper">
        <div class="zolo-chat-widget" id="standalone-widget" data-theme-mode="${configObj.themeMode}">
            <div class="zolo-chat-header">
                <div class="bot-avatar-wrapper">
                    <div class="bot-avatar-inner" style="background: linear-gradient(135deg, ${configObj.accentColor}, #06b6d4)">
                        <i data-lucide="bot"></i>
                        <span class="active-badge"></span>
                    </div>
                </div>
                <div class="bot-header-info">
                    <h4>${configObj.name}</h4>
                    <span>${configObj.statusText}</span>
                </div>
            </div>
            <div class="zolo-chat-messages" id="messages"></div>
            <div class="zolo-quick-chips" id="chips"></div>
            <div class="zolo-chat-input-bar">
                <input type="text" id="input" placeholder="Type here...">
                <button class="send-btn" id="send" disabled><i data-lucide="send"></i></button>
            </div>
        </div>
    </div>
    <script src="https://raw.githack.com/aurum/zolobot/main/chatbot.js"></script>
    <script>
        window.addEventListener('load', () => {
            const engine = new ZoloBotEngine('standalone-widget');
            engine.updateConfig(${JSON.stringify(configObj)});
        });
        lucide.createIcons();
    </script>
</body>
</html>`;

        const blob = new Blob([bundleHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${configObj.name.toLowerCase().replace(/\s+/g, '-')}-standalone.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    escapeHTML(text) {
        if (!text) return '';
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }
}

// Start Application on Load
window.addEventListener('DOMContentLoaded', () => {
    window.App = new DashboardApp();
    lucide.createIcons();
});
