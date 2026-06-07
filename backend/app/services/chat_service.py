from app.agents.conversation_agent import create_conversation_agent
from app.agents.state import AgentState

async def chat_service(user_message, conversation_id, user_id):
    initial_state: AgentState = {
            "conversation_id": conversation_id,
            "user_id": user_id,
            "user_message": user_message,
            "intent": "",
            "context": "",
            "response": "",
            "message_ids": []
        }
    graph = create_conversation_agent()
    result = await graph.ainvoke(initial_state)
    return result