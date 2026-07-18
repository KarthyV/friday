import operator
from typing import Annotated, TypedDict

class AgentState(TypedDict):
    conversation_id: str
    user_id: str
    user_message: str
    intent: str
    context: str
    response: str
    message_ids: Annotated[list[str], operator.add]