from app.services.embedding_model import reranker_model
from app.services.vector_db import pc_index
from app.services.embedding_model import embedding_model
from typing import Optional


async def apply_reranking(query:str, matches: list[dict]) -> list[dict]:
    pairs = [[query, match.metadata['text']] for match in matches]
    scores = reranker_model.predict(pairs)

    scored_chunks = list(zip(scores, matches))

    scored_chunks.sort(key=lambda x: x[0], reverse=True)

    top_chunks = scored_chunks[:5]

    return top_chunks

async def retrieve_relevant_chunks(query: str, user_id: str, top_k: int = 5) -> str:
   query_embedding = embedding_model.encode(query).tolist()

   query_results = pc_index.query(
    vector = query_embedding,
    top_k = 10, # Implementing reranking of RAG context
    namespace=str(user_id),
    include_metadata=True
   )

   results = await apply_reranking(query=query, matches=query_results.matches)

   context_text = [match.metadata['text'] for score, match in results if 'text' in match.metadata]

   return "\n".join(context_text)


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