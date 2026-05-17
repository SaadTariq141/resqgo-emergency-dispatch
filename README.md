# 🚑 ResQGo: Full-Stack Multi-Agent Emergency Dispatcher

ResQGo is an intelligent, full-stack emergency ambulance routing application designed to evaluate real-time location telemetry, score nearby medical facilities using a **Rule-Based AI Agent**, and predict travel timelines via a custom vehicle-aware **Linear Regression Model**. Driving geometries are fetched live using the **Open Source Routing Machine (OSRM) API** mapping over live OpenStreetMap records.

---

## 🖥️ Method 1: Local PC/Laptop Execution (For Professor's Evaluation)

Follow these instructions to run the entire full-stack application locally on any machine using a single master terminal runtime command.

### 📋 Prerequisites
Ensure you have **Node.js** (v18+) and **Python** (3.9+) installed on your computer.

### 🛠️ Installation & Setup

1. **Clone the repository and enter the directory:**
   ```bash
   git clone <paste-your-github-repository-url-here>
   cd resqgo-emergency-dispatch
Configure the Frontend Ecosystem:

Bash
cd resqgo-frontend
npm install
Configure the Backend Server Environment:
Open a separate terminal window or navigate back to the root, then enter the backend directory:

Bash
cd ../resqgo-backend
python -m venv venv
Activate the virtual environment:

Windows (Command Prompt): venv\Scripts\activate

Windows (PowerShell): .\venv\Scripts\activate

Mac/Linux: source venv/bin/activate

Install the backend core dependencies:

pip install flask flask-cors requests

Install the Master Startup Concurrently Engine:
Navigate back to your main master root directory:

Bash
cd ..
npm install
🚀 Running the App Locally
From your main master root directory, execute the master startup command:

Bash
npm start
System Action: This will automatically initialize your Flask backend server on port 5000, boot up your React compilation engine, and automatically open your default web browser straight to the responsive application interface.

📱 Method 2: Android Mobile Deployment (Via Netlify & ngrok)
This architecture serves the client layout securely via cloud servers while tunneling data pipelines securely back to our local host environment, permitting live mobile-hardware testing.

🌐 Secure Cloud Link
Live Production Build: https://<your-netlify-app-name>.netlify.app

📱 Steps to Run & Validate on your Mobile Device
Enable Mobile Routing in Code:
Inside resqgo-frontend/src/App.jsx, change IsMobileTestingMode to true:

JavaScript
const IsMobileTestingMode = true;
Start the Laptop Engine Room with Tunneling:
From your master root project directory, run the mobile pipeline setup:

Bash
npm run start-mobile
(This boots your local backend, frontend, and fires up your secure ngrok tunnel simultaneously).

Authorize Browser Sandbox Permissions (Crucial Android Chrome Step):

Open Chrome on your Android device.

Paste your active ngrok HTTPS forwarding URL link (e.g., https://canon-engine-storewide.ngrok-free.dev) directly into a blank tab and hit enter.

If an ngrok warning screen appears, tap the blue "Visit Site" or "Proceed" button. This tells Android's security sandbox that you explicitly trust your laptop's proxy tunnel.

Execute the Application Live:

Open your live public Netlify URL on your mobile browser.

Tap the 📍 Auto-Link tab to fetch your precise device hardware GPS coordinates (or use the Manual override matrix).

Choose your travel modality configuration (Ambulance, Car, or Bike/Motorcycle).

Press 🚨 INITIATE SMART SOS.