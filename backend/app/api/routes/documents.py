from typing import Optional
from app.services.document_service import process_document
from fastapi import APIRouter
from app.api.authenticate import get_current_user
from fastapi import UploadFile, Depends, File, Form, HTTPException

document_router = APIRouter()


@document_router.post('/document/upload')
async def upload_document(file: UploadFile = File(...), conversation_id: str = Form(...), message_id: Optional[str] = Form(None), user: dict = Depends(get_current_user)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    result = await process_document(file, str(user["user_id"]), conversation_id, message_id = message_id)    
    return result
   
   