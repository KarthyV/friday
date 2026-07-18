from app.services.chat_service import chat_service
from app.api.authenticate import get_current_user
from app.agents.conversation_agent import create_conversation_agent
from app.agents.state import AgentState
from fastapi import APIRouter, HTTPException, Depends
from app.models.conversation import Conversation
from app.models.message import Message
from app.utils.guardrails import GuardrailViolation
from app.core.logging import get_logger

logger = get_logger(__name__)

chat_router = APIRouter()

@chat_router.post('/chat')
async def chat_endpoint(request: dict, user: dict = Depends(get_current_user)) -> dict:
    try:
        user_message = request.get("message")
        user_conversation_id = request.get("conversation_id")
        user_id = user["user_id"]
        if not user_message or not user_conversation_id or not user_id:
            raise HTTPException(status_code=400, detail="Message, conversation_id, and user_id are required.")

        result = await chat_service(user_message, user_conversation_id, user_id)
        return result
    except GuardrailViolation as e:
        logger.warning(
            "guardrail.request_rejected",
            reason=e.reason,
            conversation_id=user_conversation_id,
            user_id=user_id,
        )
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@chat_router.post('/chat/create_conversation')
async def create_conversation(user: dict = Depends(get_current_user)) -> dict:
    try:
        new_conversation = Conversation(
            user_id=user["user_id"],
            message_ids=[]
        )
        await new_conversation.insert()
        return {"conversation_id": str(new_conversation.id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@chat_router.get('/chat/{conversation_id}')
async def get_conversation_history(conversation_id: str, user: dict = Depends(get_current_user)) -> dict:
    try:
        if not conversation_id:
            raise HTTPException(status_code=400, detail="Conversation ID is required.")

        # Find the conversation
        conversation = await Conversation.get(conversation_id)
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found.")
        
        # Verify the conversation belongs to the user
        if conversation.user_id != user["user_id"]:
            raise HTTPException(status_code=403, detail="Access denied.")
        
        # Fetch all messages for this conversation (like SQL: WHERE conversation_id = ...)
        messages = await Message.find(
            Message.conversation_id == conversation_id
        ).sort("+created_at").to_list()
        
        # Return conversation with populated messages
        return {
            **conversation.model_dump(mode='json'),
            "messages": [msg.model_dump(mode='json') for msg in messages]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@chat_router.get('/conversations')
async def get_all_conversations(user: dict = Depends(get_current_user)) -> dict:
    try:
        conversations = await Conversation.find(
            Conversation.user_id == user['user_id']
        ).sort('-last_active').to_list()

        return {
            'status': 'success',
            'conversations': [conv.model_dump(mode='json') for conv in conversations]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@chat_router.delete('/conversations/{conversation_id}')
async def delete_conversations(conversation_id: str, user: dict = Depends(get_current_user)):
    try:
        conversation = await Conversation.get(conversation_id)
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        if conversation.user_id != user['user_id']:
            raise HTTPException(status_code=403, detail="Access denied.")
        
        await Message.find(Message.conversation_id == conversation_id).delete()
        await conversation.delete()

        return {'status': 'success'}    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))    