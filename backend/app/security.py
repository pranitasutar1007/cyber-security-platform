import hashlib, hmac, os
from datetime import datetime, timedelta, timezone
import jwt
from dotenv import load_dotenv
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY", "")
if len(SECRET_KEY) < 32:
    raise RuntimeError("Set SECRET_KEY in backend/.env to a random string of at least 32 characters.")
TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "60"))
def hash_password(password: str) -> str:
    salt=os.urandom(16); digest=hashlib.pbkdf2_hmac("sha256",password.encode(),salt,310000)
    return salt.hex()+"$"+digest.hex()
def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex,digest_hex=stored.split("$",1)
        digest=hashlib.pbkdf2_hmac("sha256",password.encode(),bytes.fromhex(salt_hex),310000)
        return hmac.compare_digest(digest.hex(),digest_hex)
    except (ValueError,TypeError): return False
def create_access_token(user_id: int) -> str:
    exp=datetime.now(timezone.utc)+timedelta(minutes=TOKEN_MINUTES)
    return jwt.encode({"sub":str(user_id),"exp":exp},SECRET_KEY,algorithm="HS256")
