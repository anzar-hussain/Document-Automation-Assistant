# Document Automation Assistant

Document Automation Assistant is a small web application for generating concise summaries with the Groq API. It consists of a FastAPI backend and a static browser interface. A user enters text in the interface, submits it, reviews the generated summary, and can download a text file. An extractive local mode is available when no API call is desired.

## Features

- Generates summaries through the Groq API.
- Offers a local extractive mode that does not use credentials or network access.
- Provides a browser-based prompt form and displays the generated result.
- Saves the complete generated summary on the server as `app/generated_docs/summary.txt`.
- Offers health and summary API endpoints.
- Exposes FastAPI's interactive API documentation when the server is running.

## Project structure

```text
.
├── app/
│   ├── api/
│   │   ├── routes_health.py     # Health check endpoint
│   │   └── routes_summary.py    # Summary generation and download endpoints
│   ├── frontend/
│   │   ├── index.html           # Browser interface
│   │   ├── script.js            # API calls and browser-side download
│   │   └── style.css            # Interface styling
│   ├── generated_docs/          # Generated summary output
│   ├── services/
│   │   └── llm_service.py       # Groq client and summary generation
│   ├── config.py                # Environment-based settings
│   └── main.py                  # FastAPI application and router setup
├── generated_docs/              # Generated documentation artifacts
├── tests/
│   ├── README.md
│   └── requirements.txt
└── test_openai.py                # Direct Groq connectivity check
```

## Requirements

- Python 3
- A Groq API key for the default Groq mode; local mode needs no key

The repository currently keeps its Python dependency list in `tests/requirements.txt`; there is no root-level `requirements.txt` or packaging manifest.

## Setup

1. From the repository root, create and activate a virtual environment:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell prevents activation, use the appropriate activation command for your shell, or invoke the environment's Python directly as `.\.venv\Scripts\python.exe`.

2. Install the listed dependencies:

   ```powershell
   python -m pip install -r tests\requirements.txt
   ```

3. Add your Groq API key and model to `.env` in the repository root:

   ```dotenv
   GROQ_API_KEY=your-key-here
   GROQ_MODEL=openai/gpt-oss-20b
   SUMMARY_PROVIDER=groq
   ```

   Keep the key private; `.env` is excluded by `.gitignore`. The selected model must be available to your Groq account. To run without an API call, set `SUMMARY_PROVIDER=local`; this extracts key sentences from source text but cannot answer general knowledge questions.

## Run the application

Start the API from the repository root:

```powershell
python -m uvicorn app.main:app --reload
```

The API will normally be available at `http://127.0.0.1:8000`. If that port is occupied, start it with `--port 8001` and use `http://127.0.0.1:8001/`. FastAPI's interactive documentation is at `/docs`.

Open `http://127.0.0.1:8001/` in a browser to use the currently running app. You can also open `app/frontend/index.html` directly; it connects to `http://127.0.0.1:8001` by default. If you run the backend on another port, change the file-open fallback in `app/frontend/script.js` or set `window.__API_BASE` before `script.js` loads.

## API

### `GET /health`

Returns a simple liveness response:

```json
{
  "status": "ok",
  "server": "running"
}
```

### `POST /summary/generate`

Generates a summary from a JSON request body. For example:

```powershell
curl.exe -X POST "http://127.0.0.1:8000/summary/generate" -H "Content-Type: application/json" -d "{\"prompt\":\"Paste text to summarize here.\"}"
```

The response contains a success status, a message, a file ID, and a preview. Each full result is saved as a separate file under `app/generated_docs/`.

### `GET /summary/download`

Downloads the generated output as `summary.txt` using the file ID returned by `/summary/generate`, for example `/summary/download/<file_id>`.

## How it works

1. The browser validates that the prompt is not empty and sends it to `POST /summary/generate`.
2. The summary route calls `generate_summary` in the LLM service.
3. Groq mode sends the prompt to the configured model through the Responses API. Local mode instead picks representative sentences without making a network request.
4. The API saves the full text and returns a preview.
5. The browser displays the full result and can download it from the server.

## Configuration and operational notes

- Configuration is loaded from environment variables (and a root `.env` file when present) in `app/config.py`.
- Groq mode is the default and uses `GROQ_API_KEY` on the server. Local mode is selected with `SUMMARY_PROVIDER=local` and never initializes or calls the Groq client.
- The application currently allows cross-origin requests from any origin. Restrict CORS origins before exposing the service beyond local development.
- Each summary is saved to its own generated file, so concurrent requests do not overwrite each other.
- `test_openai.py` is an optional Groq connectivity check; it uses the API only when you explicitly run it with `SUMMARY_PROVIDER=groq` and a valid key.

## Generated files

Generated output is written under `app/generated_docs/`. The root-level `generated_docs/` directory contains generated documentation artifacts. Both generated-documents directories are ignored by Git according to `.gitignore`.
