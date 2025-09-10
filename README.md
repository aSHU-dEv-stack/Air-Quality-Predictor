Air-Quality Predictor (Frontend + TF.js)

Overview
This is a lightweight, browser-based Air-Quality Predictor. It lets you:
- Upload a CSV (prototype) or fetch recent air-quality data from OpenAQ
- Inspect and clean basic features
- Train a simple TensorFlow.js model in-browser
- Make predictions and download the trained model

Tech Stack
- Frontend: HTML, CSS, JavaScript
- ML (in-browser): TensorFlow.js
- CSV parsing: PapaParse
- Data source: OpenAQ API (public) or CSV upload
- Optional backend: Node/Java service for ingestion/training; Firebase/Firestore for storage/analytics

Quick Start
1) Open index.html directly in your browser, or use a static server:
   - VS Code Live Server, or
   - Python: `python -m http.server 5500`
2) Upload the sample CSV under `data/sample_air_quality.csv` or click "Fetch from OpenAQ".
3) Configure features/label, then train. Save or load the model with the provided buttons.

Project Structure
- index.html               → App shell
- styles.css               → Basic styling
- app.js                   → App bootstrap and UI logic
- js/
  - tfmodel.js             → TF.js model build/train/predict
  - data.js                → CSV parsing and feature prep
  - openaq.js              → OpenAQ API helper
- data/
  - sample_air_quality.csv → Example dataset
- week1/, week2/, week3/   → Milestone guidance and tasks

Roadmap
- Add feature scaling and normalization options
- Add model comparison (Linear, Dense NN, RandomForest via wasm/port if desired)
- Add evaluation charts (loss/accuracy, residuals)
- Optional: Hook up Firebase/Firestore for storing runs/metrics

Credits
- OpenAQ API
- TensorFlow.js
- PapaParse


