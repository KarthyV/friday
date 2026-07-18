from app.models.conversation import Conversation
from app.services.nlp_classifier import classifier
from app.agents.state import AgentState
from app.models.message import Message, MessageRole
# from langchain_groq import ChatGroq
from app.core.config import settings
from langchain_core.messages import SystemMessage, HumanMessage
from datetime import datetime
from app.services.rag_service import retrieve_relevant_chunks
from app.services.llm_service import chat_client
from app.utils.guardrails import validate_input, build_guarded_prompt, validate_output, check_classified_intent, HARM_LABEL
from app.core.logging import get_logger

logger = get_logger(__name__)

# chat_client = ChatGroq(
#     model="llama-3.3-70b-versatile",
#     api_key=settings.GROQ_API_KEY,
#     temperature=0.7,
#     max_tokens=100
# )

def apply_input_guardrail(state: AgentState) -> dict:
    return {"user_message": validate_input(state["user_message"])}


def detect_intent(state: AgentState) -> dict:
   result = classifier(
       state["user_message"],
       candidate_labels=['document_query', 'general_chat', 'memory_recall', HARM_LABEL],
   )
   top_label, top_score = result['labels'][0], result['scores'][0]
   check_classified_intent(top_label, top_score)

   logger.info("intent.detected", intent=top_label, score=top_score)
   return {"intent": top_label}


async def retrieve_context(state: AgentState) -> dict:
    retrieved_context = ""
    if state['intent'] == 'document_query':
        retrieved_context = await retrieve_relevant_chunks(
            query=state["user_message"],
            user_id=state["user_id"]
        )

    last_few_messages = await Message.find(Message.conversation_id == state["conversation_id"]).sort("-created_at").limit(5).to_list()
    chat_history = "\n".join([f"{msg.role.value}: {msg.content}" for msg in last_few_messages])

    if retrieved_context:
        context = f"Retrieved Document Context:\n{retrieved_context}\n\nChat History:\n{chat_history}"
    else:
        context = f"Chat History:\n{chat_history}"

    logger.info(
        "context.retrieved",
        used_document_context=bool(retrieved_context),
        retrieved_context_preview=retrieved_context[:500],
        history_messages=len(last_few_messages),
    )
    return {"context": context}

async def generate_response(state: AgentState) -> dict:
    base_prompt = f"""You are a helpful assistant named friday. And you are talking to a user. Based on the user's message, your intent, and the conversation context, generate an appropriate response.
    The user has the following intent: {state['intent']}.

Use the following context to generate a response:
{state['context']}

Your response should be relevant to the last 5 messages of the user, and should be helpful and informative. If the user's message is a question, try to answer it based on the context. If it's a general chat, respond in a friendly manner. If it's a document query, try to provide information related to the document mentioned in the context.

The "Retrieved Document Context" section above, if present, is freshly retrieved and authoritative for this turn. Prioritize it over anything said earlier in the Chat History. If an earlier assistant message in the Chat History gave a different answer (e.g. said the information wasn't available) but the Retrieved Document Context now contains it, trust the Retrieved Document Context and correct the earlier answer instead of repeating it.
"""
    system_prompt = build_guarded_prompt(base_prompt)
    human_prompt = state["user_message"]

    response = await chat_client.ainvoke([
        SystemMessage(content=system_prompt),
        HumanMessage(content=human_prompt)
    ])
    logger.info("response.generated", length=len(response.content))
    return {"response": response.content}


def apply_output_guardrail(state: AgentState) -> dict:
    return {"response": validate_output(state["response"])}

async def save_response(state: AgentState) -> dict:
    # Create and insert user message
    new_user_message = Message(
        role="user",
        conversation_id=state["conversation_id"],
        content=state["user_message"],
        token_count=len(state["user_message"].split())
    )
    await new_user_message.insert()

    # Create and insert assistant message
    assistant_message = Message(
        role="assistant",
        conversation_id=state["conversation_id"],
        content=state["response"],
        token_count=len(state["response"].split())
    )
    await assistant_message.insert()

    # Update conversation with both message IDs
    conversation = await Conversation.get(state["conversation_id"])
    conversation.message_ids.extend([str(new_user_message.id), str(assistant_message.id)])
    conversation.last_active = datetime.utcnow()

    # Automatically generate conversation title if it is missing or empty
    if not conversation.title:
        try:
            # Query the first user and assistant messages for this conversation
            first_user_msg = await Message.find(
                Message.conversation_id == state["conversation_id"],
                Message.role == MessageRole.USER
            ).sort("+created_at").first_or_none()
            
            first_assistant_msg = await Message.find(
                Message.conversation_id == state["conversation_id"],
                Message.role == MessageRole.ASSISTANT
            ).sort("+created_at").first_or_none()
            
            if first_user_msg and first_assistant_msg:
                title_prompt = (
                    "You are an AI assistant. Your task is to generate a concise and relevant title "
                    "for a chat conversation based on the first user message and the first assistant response. "
                    "The title should be brief (maximum of 5-6 words), descriptive, and engaging. "
                    "Do NOT use markdown, formatting, quotes, or any prefix/suffix. Return ONLY the plain text title."
                )
                input_text = f"First User Message: {first_user_msg.content}\nFirst Assistant Response: {first_assistant_msg.content}"
                
                title_response = await chat_client.ainvoke([
                    SystemMessage(content=title_prompt),
                    HumanMessage(content=input_text)
                ])
                
                generated_title = title_response.content.strip().strip('"\'')
                if generated_title:
                    conversation.title = generated_title
        except Exception:
            logger.exception("conversation.title_generation_failed")

    await conversation.save()

    logger.info(
        "response.saved",
        user_message_id=str(new_user_message.id),
        assistant_message_id=str(assistant_message.id),
    )
    return {"message_ids": [str(new_user_message.id), str(assistant_message.id)]}