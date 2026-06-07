import base64   
from app.services.llm_service import chat_client
from langchain_core.messages import HumanMessage

async def audio_transcribe(file):
   audio_bytes = await file.read()  
   audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')

   message = HumanMessage(
    content = [
        {
            "type": 'media',
            'mime_type': file.content_type,
            "data": audio_base64
        },
        {
            "type": 'text',
            "text": "Transcribe this audio exactly as spoken, Return only the transcription, nothing else"
        }
    ]
   )

   response = await chat_client.ainvoke([message]) 

   print(response)

   return response.content