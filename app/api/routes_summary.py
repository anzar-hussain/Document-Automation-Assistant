from fastapi import APIRouter
from fastapi.responses import FileResponse
from app.services.llm_service import generate_summary
import os

router = APIRouter(prefix="/summary", tags=["Summary"])

OUTPUT_DIR = "app/generated_docs"
OUTPUT_FILE = f"{OUTPUT_DIR}/summary.txt"

@router.post("/generate")
def generate(prompt: str):
    summary = generate_summary(prompt)

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write(summary)

    return {
        "status": "success",
        "message": "Summary generated",
        "preview": summary[:2000]  # Return the first 2000 characters of the summary
    }

@router.get("/download")
def download():
    return FileResponse(
        path=OUTPUT_FILE,
        media_type="text/plain",
        filename="summary.txt"
    )