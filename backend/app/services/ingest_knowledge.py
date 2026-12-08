
from app.agents.knowledge_agent import create_knowledge_base

if __name__ == "__main__":
    print("Starting policy ingestion...")

    vector_store = create_knowledge_base()

    print("Policy documents successfully stored in ChromaDB!")
