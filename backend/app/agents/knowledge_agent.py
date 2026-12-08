
from pathlib import Path

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


# Project paths
BASE_DIR = Path(__file__).resolve().parents[1]

POLICY_DIR = BASE_DIR / "knowledge_base" / "policies"
VECTOR_DB_DIR = BASE_DIR / "knowledge_base" / "chroma_db"

# Embedding model
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


def load_policy_documents():
    documents = []

    for file_path in POLICY_DIR.iterdir():
        if file_path.suffix.lower() == ".txt":
            content = file_path.read_text(encoding="utf-8")

            documents.append(
                Document(
                    page_content=content,
                    metadata={"source": file_path.name}
                )
            )

    return documents


def create_knowledge_base():
    documents = load_policy_documents()

    if not documents:
        raise ValueError("No policy documents found.")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=80
    )

    chunks = splitter.split_documents(documents)

    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=str(VECTOR_DB_DIR),
        collection_name="resolvex_policies"
    )

    return vector_store



def retrieve_policy_information(question: str, top_k: int = 3):
    vector_store = Chroma(
        collection_name="resolvex_policies",
        persist_directory=str(VECTOR_DB_DIR),
        embedding_function=embeddings
    )

    results = vector_store.similarity_search_with_relevance_scores(
        question,
        k=top_k
    )

    retrieved_information = []

    for document, score in results:
        retrieved_information.append({
            "content": document.page_content,
            "source": document.metadata.get("source", "Unknown"),
            "relevance_score": round(float(score), 4)
        })

    return retrieved_information
