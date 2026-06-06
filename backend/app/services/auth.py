
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
from passlib.context import CryptContext
import base64
from app.core.config import settings
from jose import JWTError, jwt
from datetime import datetime, timedelta

# Password hashing context using bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def decrypt_aes_password(encrypted_password: str) -> str:
    """
    Decrypt AES-encrypted password sent from frontend.
    Frontend encrypts password using AES-256-CBC with the same secret key.
    
    Args:
        encrypted_password: Base64-encoded encrypted password from frontend
    
    Returns:
        Decrypted plain text password
    """
    try:
        # Decode from base64
        encrypted_data = base64.b64decode(encrypted_password)
        
        # Extract IV (first 16 bytes) and ciphertext
        iv = encrypted_data[:16]
        ciphertext = encrypted_data[16:]
        
        # Create cipher
        key = settings.AES_SECRET_KEY.encode()[:32].ljust(32, b'\0')  # Ensure 32 bytes for AES-256
        cipher = Cipher(
            algorithms.AES(key),
            modes.CBC(iv),
            backend=default_backend()
        )
        
        # Decrypt
        decryptor = cipher.decryptor()
        decrypted_padded = decryptor.update(ciphertext) + decryptor.finalize()
        
        # Remove PKCS7 padding
        padding_length = decrypted_padded[-1]
        decrypted = decrypted_padded[:-padding_length]
        
        return decrypted.decode('utf-8')
    except Exception as e:
        raise ValueError(f"Failed to decrypt password: {str(e)}")


def encrypt_aes_password(plain_password: str) -> str:
    """
    Encrypt password using AES-256-CBC (for testing or frontend reference).
    
    Args:
        plain_password: Plain text password
    
    Returns:
        Base64-encoded encrypted password
    """
    try:
        import os
        
        # Generate random IV
        iv = os.urandom(16)
        
        # Create cipher
        key = settings.AES_SECRET_KEY.encode()[:32].ljust(32, b'\0')
        cipher = Cipher(
            algorithms.AES(key),
            modes.CBC(iv),
            backend=default_backend()
        )
        
        # Add PKCS7 padding
        block_size = 16
        padding_length = block_size - (len(plain_password) % block_size)
        padded_password = plain_password + (chr(padding_length) * padding_length)
        
        # Encrypt
        encryptor = cipher.encryptor()
        ciphertext = encryptor.update(padded_password.encode()) + encryptor.finalize()
        
        # Combine IV + ciphertext and encode to base64
        encrypted_data = iv + ciphertext
        return base64.b64encode(encrypted_data).decode('utf-8')
    except Exception as e:
        raise ValueError(f"Failed to encrypt password: {str(e)}")


def hash_password(plain_password: str) -> str:
    """
    Hash password using bcrypt for secure storage.
    Bcrypt has a 72-byte limit, so we truncate the password.
    
    Args:
        plain_password: Decrypted plain text password
    
    Returns:
        Bcrypt hashed password
    """
    # Truncate to 72 bytes (bcrypt limitation)
    truncated_password = plain_password.encode('utf-8')[:72].decode('utf-8', errors='ignore')
    return pwd_context.hash(truncated_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain password against a bcrypt hash.
    
    Args:
        plain_password: Plain text password to verify
        hashed_password: Bcrypt hashed password from database
    
    Returns:
        True if password matches, False otherwise
    """
    # Truncate to 72 bytes (bcrypt limitation)
    truncated_password = plain_password.encode('utf-8')[:72].decode('utf-8', errors='ignore')
    return pwd_context.verify(truncated_password, hashed_password)
    

def decode_access_token(token: str) -> dict | None:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return {"user_id": payload.get("user_id"), "email": payload.get("email")}
    except JWTError:
        return None
    

def create_access_token(user_id: str, email: str) -> str:
    expires_in = datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRATION_HOURS)
    payload = {"user_id": user_id, "email": email, "exp": expires_in}
    token = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return token
