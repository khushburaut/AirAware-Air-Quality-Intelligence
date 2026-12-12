import hashlib
import hmac
import secrets
from typing import Optional
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db, UserAccount, AuthSession, UserSettings

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class SignupRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=4, max_length=160)
    password: str = Field(..., min_length=6, max_length=128)
    sensitivity_profile: str = "general"


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=4, max_length=160)
    password: str = Field(..., min_length=1, max_length=128)


def _hash_password(password: str, salt: str) -> str:
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return dk.hex()


def _sync_user_settings(db: Session, full_name: str, profile: str) -> None:
    row = db.query(UserSettings).first()
    if row:
        row.user_name = full_name
        row.sensitivity_profile = profile
        db.commit()


@router.post("/signup")
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    if "@" not in email_norm:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = db.query(UserAccount).filter(UserAccount.email == email_norm).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    salt = secrets.token_hex(16)
    pw_hash = _hash_password(payload.password, salt)
    user = UserAccount(
        full_name=payload.full_name.strip(),
        email=email_norm,
        password_hash=pw_hash,
        salt=salt,
        sensitivity_profile=payload.sensitivity_profile or "general",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = secrets.token_urlsafe(32)
    db.add(AuthSession(user_id=user.id, token=token))
    db.commit()

    _sync_user_settings(db, user.full_name, user.sensitivity_profile)

    return {
        "token": token,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "sensitivity_profile": user.sensitivity_profile,
        },
    }


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    user = db.query(UserAccount).filter(UserAccount.email == email_norm).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    candidate_hash = _hash_password(payload.password, user.salt)
    if not hmac.compare_digest(candidate_hash, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = secrets.token_urlsafe(32)
    db.add(AuthSession(user_id=user.id, token=token))
    db.commit()

    _sync_user_settings(db, user.full_name, user.sensitivity_profile)

    return {
        "token": token,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "sensitivity_profile": user.sensitivity_profile,
        },
    }


@router.get("/me")
def get_me(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated.")
    token = authorization.removeprefix("Bearer ").strip()
    sess = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not sess:
        raise HTTPException(status_code=401, detail="Session expired or invalid.")
    user = db.query(UserAccount).filter(UserAccount.id == sess.user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found.")
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "sensitivity_profile": user.sensitivity_profile,
    }


@router.post("/logout")
def logout(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
        db.query(AuthSession).filter(AuthSession.token == token).delete()
        db.commit()
    return {"status": "logged_out"}
