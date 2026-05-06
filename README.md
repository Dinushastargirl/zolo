# ZoloBot 🤖✨
> **Premium AI-Powered Business Chatbot Builder & Presets Dashboard**

ZoloBot is a highly interactive, responsive single-page web application designed for small businesses to create, customize, and simulate specialized AI chatbots. It comes preloaded with tailored configurations for **Plumbers, Doctors, Dentists, and Salons**, featuring an on-screen Apple iPhone simulator to preview the customer-facing chat widget in real-time.

---

## 🌟 Key Features

### 1. 📂 Core Designer Workspace
* **Dynamic Preset Selector**: Instantly toggle between **Generic**, **Plumber**, **Doctor**, **Dentist**, and **Salon** presets to pre-populate industry-tailored branding, FAQs, and pricing menus.
* **Branding & Identity Customizer**: Change bot name, online greeting subtext, accent colors, and header background colors with live real-time CSS variable syncing.
* **Business Hours & Info**: Seamlessly input support hours and contact telephone lines that integrate directly into the chatbot answers.

### 2. 🧠 Dynamic Knowledge Base Editor
* **Service & Pricing Catalog**: Build an interactive services table. Option cards are dynamically fed into the simulator's customer chat chips and pricing inquiries.
* **Interactive FAQ Builder**: Configure custom questions and responses. The chatbot parses inputs locally and replies with high contextual precision.

### 3. 📱 Live Apple iPhone Chat Simulator
* A beautifully designed 3D glassmorphic iPhone mockup sitting on the right.
* Fully interactive **Stateful Booking Engine**: The bot guides users through a structured lead-collection sequence (selecting services, choosing slots, inputting names, and leaving contact numbers).
* Dynamic CSS variables ensure design changes (color pickers, theme light/dark modes) translate instantly into the mock preview.

### 4. 📊 Real-Time CRM Lead Inbox
* A local-storage backed lead tracking ledger.
* Integrated with soft synthesizer sound chimes using the **HTML5 Web Audio API** (requires zero file dependencies) to alert you whenever a client books a slot.

### 5. 🔌 Embed Snippet & Bundle Generator
* Live-generated script tag configurations that copy instantly to your clipboard.
* Simulates custom widget standalone package downloads on-the-fly.

---

## 🛠️ Technology Stack
* **Markup & UI**: Semantic HTML5, Google Fonts (`Outfit`, `Plus Jakarta Sans`)
* **Styling**: Vanilla CSS3 (Advanced custom variables, glassmorphic backdrops, glowing keyframe animations)
* **Logic**: Modular Vanilla JavaScript (ES6+, Stateful conversation routing, Web Audio API chime oscillators, DOM event bridges)
* **Icons**: [Lucide Icons Library](https://lucide.dev/) (loaded via CDN)

---

## 🚀 How to Run Locally

You can launch and interact with ZoloBot in two simple ways:

### Method 1: Zero-Dependency Static File
Simply open the `index.html` file in any standard modern web browser (Chrome, Safari, Edge, Firefox):
```bash
# Double click index.html or run:
open index.html
```

### Method 2: Lightweight Node.js Static Server (Recommended)
Launch the built-in, lightweight Node.js server script to serve files locally on port `8085` (ideal for testing state synchronization and browser extensions):
```bash
# Run server
node server.js
```
Then, navigate to **[http://localhost:8085](http://localhost:8085)** in your browser!

---

## 📁 Repository Directory Structure
```
zolo/
├── index.html        # Main builder layout and iPhone simulator structure
├── app.css           # Premium glassmorphic workspace styles & animations
├── app.js            # Core presets state manager & CRM controller
├── chatbot.css       # Variable-driven chatbot widget styling
├── chatbot.js        # Conversation router state machine & lead dispatcher
├── server.js         # Zero-dependency local Node server (port 8085)
└── .gitignore        # Standard file excludes
```
---

*Crafted with 💖 for high-converting business pipelines.*
