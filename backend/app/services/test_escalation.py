
from app.agents.escalation_agent import analyze_escalation


test_messages = [
    "Where is my order? I want to know the delivery date.",
    "I was charged twice for the same order.",
    "I want to speak with a human support agent.",
    "My product arrived damaged and I need help.",
    "I suspect someone has made an unauthorized payment using my account."
]


if __name__ == "__main__":

    for index, message in enumerate(test_messages, start=1):

        print(f"\nTEST CASE {index}")
        print("Customer:", message)

        try:
            result = analyze_escalation(message)

            print("Agent:", result["agent"])
            print("Decision:", result["decision"])

        except Exception as error:
            print("Error:", error)
