from fastapi import APIRouter, HTTPException, Depends
from app.api.authenticate import get_current_user
from app.models.user import User
from pydantic import BaseModel
from typing import Optional

user_router = APIRouter()

@user_router.get("/user/profile")
async def get_user_profile(user: dict = Depends(get_current_user)) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    try:
        user_doc = await User.get(user["user_id"])
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        return user_doc.model_dump(mode='json', exclude={'hashed_password'})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    language: Optional[str] = None
    tone: Optional[str] = None

@user_router.patch('/user/profile')
async def update_user_profile(data: UpdateProfileRequest, user: dict = Depends(get_current_user)) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail='Unauthorised')

    
    user_profile = await User.get(user['user_id'])

    if not user_profile:
        raise HTTPException(status_code=404, detail='User not found')

    await user_profile.set(data.model_dump(exclude_none=True))    

    return user_profile.model_dump(mode='json', exclude={'hashed_password'})