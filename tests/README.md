# Document Automation Assistant

Document Automation Assistant is a small web application for generating concise summaries with an Azure OpenAI chat deployment. It consists of a FastAPI backend and a static browser interface. A user enters a prompt in the interface, submits it to the API, reviews the generated text, and can download a text file.

## Features

- Generates summaries through Azure OpenAI.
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
│   │   └── llm_service.py       # Azure OpenAI client and summary generation
│   ├── config.py                # Environment-based settings
│   └── main.py                  # FastAPI application and router setup
├── generated_docs/              # Generated documentation artifacts
├── tests/
│   ├── README.md
│   └── requirements.txt
└── test_azure.py                # Direct Azure OpenAI connectivity check
```

## Requirements

- Python 3
- An Azure OpenAI resource with a chat model deployment
- The deployment endpoint, API key, deployment name, and API version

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

3. Create a `.env` file in the repository root and provide the Azure OpenAI settings:

   ```dotenv
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
   AZURE_OPENAI_API_KEY=your-api-key
   AZURE_OPENAI_DEPLOYMENT=your-deployment-name
   AZURE_OPENAI_API_VERSION=your-api-version
   ```

   Use the endpoint, deployment name, and API version configured for your Azure OpenAI resource. Do not commit API keys or other credentials. The `.env` file is excluded by `.gitignore`.

## Run the application

Start the API from the repository root:

```powershell
python -m uvicorn app.main:app --reload
```

The API will normally be available at `http://127.0.0.1:8000`. FastAPI's interactive documentation is at `http://127.0.0.1:8000/docs`, with the OpenAPI schema at `http://127.0.0.1:8000/openapi.json`.

Open `app/frontend/index.html` in a browser to use the interface. The page sends requests to `http://127.0.0.1:8000`; if the API is hosted elsewhere, update that URL in `app/frontend/script.js`. The frontend is static and is not currently mounted or served by FastAPI.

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

Generates a summary from the `prompt` query parameter. For example:

```powershell
curl.exe -X POST "http://127.0.0.1:8000/summary/generate?prompt=Summarize%20the%20benefits%20of%20automated%20documentation"
```

The response contains a success status, a message, and a preview. The full result is written to `app/generated_docs/summary.txt`; each new request replaces that file.

### `GET /summary/download`

Downloads the most recently generated server-side output as `summary.txt`. Generate a summary first; this endpoint relies on the output file created by `/summary/generate`.

## How it works

1. The browser validates that the prompt is not empty and sends it to `POST /summary/generate`.
2. The summary route calls `generate_summary` in the LLM service.
3. The LLM service sends the prompt to the configured Azure OpenAI deployment with a system instruction to produce clear, concise summaries.
4. The API saves the full text and returns a preview capped at 1,600 characters.
5. The browser displays that preview. Its download button creates a local text download from the displayed preview; use `GET /summary/download` to retrieve the full server-side result.

## Configuration and operational notes

- Configuration is loaded from environment variables (and a root `.env` file when present) in `app/config.py`.
- The Azure OpenAI client is initialized when the LLM service module is imported. Configure the Azure settings before starting the application.
- The application currently allows cross-origin requests from any origin. Restrict CORS origins before exposing the service beyond local development.
- Summary output uses a single fixed file path, so concurrent requests or successive generations share and overwrite the same output.
- The repository does not currently include an automated application test suite. `test_azure.py` is a direct service connectivity check and requires valid Azure credentials and configuration.

## Generated files

Generated output is written under `app/generated_docs/`. The root-level `generated_docs/` directory contains generated documentation artifacts. Both generated-documents directories are ignored by Git according to `.gitignore`.
