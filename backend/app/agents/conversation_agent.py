from langgraph.graph import StateGraph
from app.agents.state import AgentState
from app.agents.intent_router import detect_intent, generate_response, retrieve_context, save_response


def create_conversation_agent():
    workflow = StateGraph(AgentState)

    workflow.add_node("intent_router", detect_intent)
    workflow.add_node("context_retriever", retrieve_context)
    workflow.add_node("llm_chain", generate_response)
    workflow.add_node("response_saver", save_response)
    
    workflow.set_entry_point("intent_router")
    workflow.add_edge("intent_router", "context_retriever")
    workflow.add_edge("context_retriever", "llm_chain")
    workflow.add_edge("llm_chain", "response_saver")

    conversation_agent = workflow.compile()
    return conversation_agent
