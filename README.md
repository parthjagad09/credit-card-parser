💳 Credit Card Statement Parser

This is a full-stack application that extracts key financial details from credit card statement PDFs. It supports multiple issuers and retrieves essential data like Total Balance Due, Payment Due Date, Statement Date, Card Last 4 Digits, and Transactions.

🚀 Tech Stack

Frontend: React (Vite)

Styling: Tailwind CSS

Backend: Python Flask

Parsing: pdfplumber

API Security: Flask-CORS

🛠️ Supported Banks

# Supports parsing for:

# Axis Bank

# Kotak Bank

# Bank of Baroda (BOB)

# American Express

# Chase Bank

# CFPB Sample Card

⚙️ Setup
🔹 Backend Setup

1. Install dependencies:

pip install Flask Flask-CORS pdfplumber


2. Run the Flask server:

python app.py


Runs on: http://127.0.0.1:5000

🔹 Frontend Setup

1. Install dependencies:

npm install
npm install lucide-react


2. Run the React app:

npm run dev


Opens at: http://localhost:5173

🧩 Key Features

1. Upload and parse credit card statements (PDF).
2. Extracts and displays key financial data.
3. Custom RegEx for each supported bank format.
4. Real transactions shown, not mock data.
5. Clean UI built with Tailwind CSS.

🧠 How It Works

1. Upload PDF → Sent to Flask API
2. Flask Backend uses pdfplumber to extract text
3. Custom Regex identifies issuer, dates, and transactions
4. Parsed Data returned as JSON → displayed in React frontend

✅ Data Extracted

1. Total Balance Due
2. Payment Due Date
3. Statement Date
4. Last 4 Digits of Card
5. Transaction History

📍 Run Both Servers
Start backend and frontend simultaneously to test the parser end-to-end.