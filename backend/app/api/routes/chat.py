from app.api.authenticate import get_current_user
from app.agents.conversation_agent import create_conversation_agent
from app.agents.state import AgentState
from fastapi import APIRouter, HTTPException, Depends
from app.models.conversation import Conversation
from app.models.message import Message

chat_router = APIRouter()

@chat_router.post('/chat')
async def chat_endpoint(request: dict, user: dict = Depends(get_current_user)) -> dict:
    try:
        user_message = request.get("message")
        user_conversation_id = request.get("conversation_id")
        user_id = user["user_id"]
        if not user_message or not user_conversation_id or not user_id:
            raise HTTPException(status_code=400, detail="Message, conversation_id, and user_id are required.")
        
        initial_state: AgentState = {
            "conversation_id": user_conversation_id,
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