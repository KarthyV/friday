from app.services.vector_db import pc_index
from app.services.embedding_model import embedding_model

def retrieve_relevant_chunks(query: str, user_id: str, top_k: int = 5) -> str:
   query_embedding = embedding_model.encode(query).tolist()

   query_results = pc_index.query(
    vector = query_embedding,
    top_k = top_k,
    namespace=str(user_id),
    include_metadata=True
   )

   context_text = [match.metadata['text'] for match in query_results.matches if 'text' in match.metadata]

   return " ".join(context_text)



from typing import Optional

def store_documents(chunks: list, user_id: str, document_id: str, message_id: Optional[str] = None, conversation_id: str = ""):

    vectors = [
        {
            'id': f"{user_id}-{document_id}-{i}",
            'values': embedding_model.encode(chunk.page_content).tolist(),
            'metadata': {
                "text": chunk.page_content,
                "document_id": document_id,
                "user_id": user_id,
                "message_id": message_id or "",
                "conversation_id": conversation_id,
                "chunk_index": i
            }
        }
        for i, chunk in enumerate(chunks)
    ]

    pc_index.upsert(
        vectors=vectors,
        namespace=user_id,
    )   