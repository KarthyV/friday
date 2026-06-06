
from app.models.message import Message
from app.services.rag_service import store_documents
from app.models.document import ProcessingStatus
from app.models.document import Document
import tempfile, os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from fastapi import HTTPException
from typing import Optional

def process_pdf_document(tmp_path: str):
   loader = PyPDFLoader(tmp_path)
   docs = loader.load()
   return docs

def process_pdf_embedding(docs):
    splitter = RecursiveCharacterTextSplitter(chunk_size = 500, chunk_overlap=50)
    chunks = splitter.split_documents(docs)
    return chunks   
   


async def process_document(fileObj: dict, user_id: str, conversation_id: str, message_id: Optional[str] = None) -> dict:
    # Document record in mongoDB
    try:
       new_document = Document(
          file_name= fileObj.filename,
          file_size= fileObj.size,
          file_type = fileObj.content_type,
          user_id = user_id,
          conversation_id = conversation_id,
          status = ProcessingStatus.PROCESSING,
          chunk_count = 0,
          pinecone_namespace = user_id,
          message_id = message_id,
       )
   
       await new_document.insert()
   
       # Save to temp file
       with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as tmp:
           tmp.write(await fileObj.read())
           tmp_path = tmp.name

       # Process the file    
       docs = process_pdf_document(tmp_path)
       chunks = process_pdf_embedding(docs)

       new_message = Message(
         role = 'user',
         conversation_id = conversation_id,
         document_id = str(new_document.id),
         content = 'File uploaded successfully',
         token_count = 0
       )

       await new_message.insert()
       # Store in pinecone    
       store_documents(chunks, user_id, str(new_document.id), str(new_message.id), conversation_id)

       # Update document status and chunk count    
       new_document.status = ProcessingStatus.COMPLETED
       new_document.chunk_count = len(chunks)
       new_document.message_id = str(new_message.id)
       await new_document.save()    
           
       return {'success':True, 'document': new_document.model_dump(mode='json')} 

    except Exception as e:
        if 'new_document' in locals() and new_document.id:
            new_document.status = ProcessingStatus.FAILED
            await new_document.save()
        raise HTTPException(status_code=500, detail=str(e)) 

    finally:
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)    
