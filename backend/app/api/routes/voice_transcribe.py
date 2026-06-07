from app.services.chat_service import chat_service
from fastapi import APIRouter, UploadFile, File, HTTPException, Form, Depends
from app.services.transcribe_audio import audio_transcribe
from app.api.authenticate import get_current_user
from app.api.routes.chat import chat_endpoint


voice_transcribe_router = APIRouter()

@voice_transcribe_router.post('/voice/chat')
async def transcribe_audio(file: UploadFile = File(...), conversation_id: str = Form(...), user: dict = Depends(get_current_user)):
    try:
        if file.content_type not in ['audio/mp3', 'audio/m4a', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg']:
            raise HTTPException(status_code=400, detail="Only mp3, mp4, wav, webm and ogg files are allowed")
        
        transcription = await audio_transcribe(file)

        response = await chat_service(transcription, conversation_id, user["user_id"])

        return {
            'status': 'success',
            'transcription': transcription,
            'response': response
        }    

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    