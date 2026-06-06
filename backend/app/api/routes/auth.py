from fastapi import APIRouter, HTTPException, Depends
from app.models.user import User
from app.services.auth import create_access_token, decrypt_aes_password, hash_password, verify_password

auth_router = APIRouter()

@auth_router.post("/register")
async def register_user(request: dict):
    try:
        if "email" not in request or "password" not in request or "name" not in request:
            raise HTTPException(status_code=400, detail="Email, password, and name are required.")
        
        # Check if user already exists
        existing_user = await User.find_one(User.email == request["email"])
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered.")
        
        # Decrypt AES-encrypted password from frontend
        try:
            # plain_password = decrypt_aes_password(request["password"])
            plain_password = request["password"]  # For testing without AES decryption
        except ValueError as e:
            raise HTTPException(status_code=400, detail="Invalid encrypted password format.")
        
        # Hash the decrypted password for secure storage
        hashed_password = hash_password(plain_password)
        
        # Create new user
        new_user = User(
            email=request["email"],
            hashed_password=hashed_password,
            name=request["name"]
        )

        await new_user.insert()
        


        return {"message": "User registered successfully.", "user_id": str(new_user.id)}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

@auth_router.post("/login")
async def login_user(request: dict):
    try:
        if "email" not in request or "password" not in request:
            raise HTTPException(status_code=400, detail="Email and password are required.")
        
        # Find user by email
        user = await User.find_one(User.email == request["email"])
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        
        # Decrypt AES-encrypted password from frontend
        try:
            # plain_password = decrypt_aes_password(request["password"])
            plain_password = request["password"]  # For testing without AES decryption
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid encrypted password format.")
        
        # Verify password against stored hash
        if not verify_password(plain_password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        
        # Update last active timestamp
        from datetime import datetime
        user.last_active = datetime.utcnow()
        await user.save()
        
        return {
            "message": "Login successful.",
            "user_id": str(user.id),
            "token": create_access_token(user_id=str(user.id), email=user.email)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
