
from app.agents.response_agent import generate_support_response


customer_message = (
    "I received my product yesterday, but I want to return it. "
    "How many days do I have to request a return?"
)

print("\nCustomer message:")
print(customer_message)

print("\nGenerating AI response...\n")

result = generate_support_response(customer_message)

print("AGENT:", result.get("agent", "Response Generation Agent"))
print("\nAI RESPONSE:")
print(result["response"])

print("\nPOLICY SOURCES:")
for source in result["sources"]:
    print("-", source)
