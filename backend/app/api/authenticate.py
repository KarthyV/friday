


from fastapi import HTTPException, Header, Depends
from app.services.auth import decode_access_token

def get_header_token(authorization: str = Header(None)) -> str:
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    return authorization

def get_current_user(authorization: str = Depends(get_header_token)) -> dict:
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    try:
        schema, token = authorization.split(" ")
        if schema.lower() != "bearer":
            raise ValueError("Invalid authentication schema")
        
    except ValueError:
            raise HTTPException(status_code=401, detail="Invalid authorization header format")
        
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return payload


        