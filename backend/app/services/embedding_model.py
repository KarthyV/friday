from sentence_transformers import SentenceTransformer, CrossEncoder

embedding_model = SentenceTransformer(
    'all-MiniLM-L6-v2'
)

reranker_model = CrossEncoder('cross-encoder/ms-marco-MiniLM-L-6-v2')