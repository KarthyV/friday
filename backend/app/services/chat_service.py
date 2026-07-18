import uuid

from app.agents.conversation_agent import create_conversation_agent
from app.agents.state import AgentState
from app.core.logging import bind_request_context, clear_request_context, get_logger

logger = get_logger(__name__)

async def chat_service(user_message, conversation_id, user_id):
    request_id = str(uuid.uuid4())
    bind_request_context(request_id=request_id, conversation_id=conversation_id, user_id=user_id)
    try:
        logger.info("chat.request.received", message_length=len(user_message or ""))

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

        logger.info("chat.request.completed", intent=result.get("intent"))
        return result
    except Exception:
        logger.exception("chat.request.failed")
        raise
    finally:
        clear_request_context()
