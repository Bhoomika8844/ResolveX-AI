
from app.agents.knowledge_agent import retrieve_policy_information

questions = [
    "How many days do customers have to return a product?",
    "How long do refunds take?",
    "What should a customer do if their product arrives damaged?",
    "Can customers cancel an order after it has been shipped?"
]

for question in questions:
    print("\n" + "=" * 70)
    print("QUESTION:", question)

    results = retrieve_policy_information(question, top_k=2)

    for index, result in enumerate(results, start=1):
        print(f"\nRESULT {index}")
        print("SOURCE:", result["source"])
        print("CONTENT:", result["content"])
