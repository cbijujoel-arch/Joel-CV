# Joel CV

Joel CV is an AI-assisted resume builder with ATS analysis and PDF export.

## Quick start on Windows

1. Install Python 3.10 or newer.
2. Open PowerShell in this project folder:

   ```powershell
   cd "G:\Projects\Joel CV\joel-cv"
   python -m venv ..\.venv
   ..\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```

3. Double-click `start_app.bat`.
4. The backend starts and your browser opens automatically at:

   http://127.0.0.1:5000

Keep the command window open while using the application. Close it to stop the backend.

## Environment configuration

AI bullet enhancement requires an API key. Create `backend/.env` and add the key expected by `backend/services/ai_service.py`:

```env
OPENAI_API_KEY=your_api_key_here
```

The ATS analyzer, resume builder, and PDF export do not require an AI key unless they use AI enhancement.

## Manual start

From the project folder, run:

```powershell
..\.venv\Scripts\python.exe backend\app.py
```

Then open `http://127.0.0.1:5000` in a browser.

## Project structure

- `backend/app.py` - Flask API and frontend server
- `backend/services/ai_service.py` - AI bullet enhancement
- `backend/services/pdf_service.py` - PDF generation
- `frontend/index.html` - application interface
- `frontend/css/styles.css` - application styling
- `frontend/js/` - builder, analyzer, and API browser logic
- `start_app.bat` - one-click Windows startup

## Important note about `index.html`

Opening `frontend/index.html` directly cannot start the backend. Browsers are not allowed to launch Python programs from a local HTML file. Use `start_app.bat`; it starts the backend and opens the frontend automatically in the browser.

## API health check

When the application is running, visit:

`http://127.0.0.1:5000/api/health`

A working server returns a JSON response with `"status": "ok"`.
