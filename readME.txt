UGME History of Medicine Interactive Timeline (SED 2115A)
=========================================================

Prerequisites:
- Node.js (v18 or higher)
- npm
- MongoDB running locally on mongodb://127.0.0.1:27017 (or set MONGO_URI environment variable)

Installation & Running Instructions:
1. Extract the project zip folder and open a terminal inside the extracted directory.
2. Install required dependencies:
   npm install
3. Start the Node.js server:
   npm start
4. Open a web browser and navigate to:
   http://localhost:3000

Notes on Resiliency:
- On first startup, the server automatically seeds MongoDB with the medical history timeline nodes.
- If MongoDB is temporarily unreachable, the application automatically switches to an in-memory fallback dataset and catches uncaught exceptions so the website remains operational 24/7.