from fastapi import APIRouter, HTTPException, Depends
from app.api.authenticate import get_current_user
from app.models.user import User

user_router = APIRouter()

@user_router.get("/userProfile")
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