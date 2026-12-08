
from app.agents.knowledge_agent import retrieve_policy_information

test_cases = [
    {
        "question": "How long do customers have to return products?",
        "expected_keyword": "7 days"
    },
    {
        "question": "How many business days do refunds take?",
        "expected_keyword": "5 to 7 business days"
    },
    {
        "question": "When should damaged products be reported?",
        "expected_keyword": "48 hours"
    },
    {
        "question": "Can I cancel an order after shipping?",
        "expected_keyword": "shipped"
    }
]

passed = 0

for test in test_cases:
    results = retrieve_policy_information(test["question"], top_k=3)

    combined_content = " ".join(
        result["content"].lower() for result in results
    )

    expected = test["expected_keyword"].lower()
    success = expected in combined_content

    if success:
        passed += 1

    print("\nQuestion:", test["question"])
    print("Expected:", expected)
    print("Result:", "PASS" if success else "CHECK")
    
    for result in results:
        print(
            "Relevance:",
            result["relevance_score"],
            "| Source:",
            result["source"]
        )

print("\n" + "=" * 40)
print(f"Retrieval checks passed: {passed}/{len(test_cases)}")
