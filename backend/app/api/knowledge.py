
import shutil
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.auth import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.agents.knowledge_agent import (
    embeddings,
    VECTOR_DB_DIR,
    POLICY_DIR,
)

from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from pypdf import PdfReader


router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Base"])

POLICY_DIR.mkdir(parents=True, exist_ok=True)
VECTOR_DB_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".txt", ".pdf"}
MAX_FILE_SIZE = 10 * 1024 * 1024


def get_vector_store():
    return Chroma(
        collection_name="resolvex_policies",
        persist_directory=str(VECTOR_DB_DIR),
        embedding_function=embeddings,
    )


def extract_text(file_path: Path):
    if file_path.suffix.lower() == ".txt":
        return file_path.read_text(encoding="utf-8")

    reader = PdfReader(str(file_path))
    return "\n".join(
        page.extract_text() or ""
        for page in reader.pages
    )


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are supported."
        )

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="File is empty.")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 10 MB."
        )

    document_id = uuid4().hex
    safe_name = f"{document_id}{extension}"
    file_path = POLICY_DIR / safe_name

    try:
        file_path.write_bytes(content)

        text = extract_text(file_path)

        if not text.strip():
            raise ValueError("No readable text found in the document.")

        document = Document(
            page_content=text,
            metadata={
                "source": safe_name,
                "original_name": Path(file.filename).name,
                "uploaded_by": str(current_user.id),
            },
        )

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=80,
        )

        chunks = splitter.split_documents([document])

        vector_store = get_vector_store()

        vector_store.add_documents(
            chunks,
            ids=[
                f"{document_id}_{index}"
                for index in range(len(chunks))
            ],
        )

        return {
            "success": True,
            "message": "Document uploaded and indexed successfully.",
            "document": {
                "id": document_id,
                "name": Path(file.filename).name,
                "type": extension.replace(".", "").upper(),
                "chunks": len(chunks),
            },
        }

    except Exception as exc:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Document processing failed: {str(exc)}",
        )


@router.get("/")
def list_documents(
    current_user: User = Depends(get_current_user),
):
    documents = []

    for file_path in POLICY_DIR.iterdir():
        if file_path.is_file() and file_path.suffix.lower() in ALLOWED_EXTENSIONS:
            documents.append({
                "id": file_path.stem,
                "name": file_path.name,
                "type": file_path.suffix.replace(".", "").upper(),
                "size": file_path.stat().st_size,
            })

    return {
        "success": True,
        "documents": documents,
        "total": len(documents),
    }


@router.delete("/{document_id}")
def delete_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
):
    matching_files = [
        path for path in POLICY_DIR.iterdir()
        if path.is_file()
        and path.stem == document_id
        and path.suffix.lower() in ALLOWED_EXTENSIONS
    ]

    if not matching_files:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    file_path = matching_files[0]

    try:
        vector_store = get_vector_store()

        vector_store.delete(
            where={"source": file_path.name}
        )

        file_path.unlink()

        return {
            "success": True,
            "message": "Document deleted successfully."
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not delete document: {str(exc)}",
        )
