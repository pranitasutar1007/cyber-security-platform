import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import select, func
import jwt
from jwt import InvalidTokenError
from dotenv import load_dotenv
from .database import Base, engine, get_db
from . import models, schemas
from .security import hash_password, verify_password, create_access_token, SECRET_KEY
load_dotenv()
Base.metadata.create_all(bind=engine)
app=FastAPI(title="CyberGuard API",version="1.0.0")
origins=[x.strip() for x in os.getenv("FRONTEND_ORIGINS","http://localhost:5173,http://127.0.0.1:5173").split(",")]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
bearer=HTTPBearer(auto_error=False)
def current_user(credentials: HTTPAuthorizationCredentials=Depends(bearer),db: Session=Depends(get_db)):
    if not credentials: raise HTTPException(401,"Sign in required")
    try: uid=int(jwt.decode(credentials.credentials,SECRET_KEY,algorithms=["HS256"])["sub"])
    except (InvalidTokenError,KeyError,ValueError): raise HTTPException(401,"Invalid or expired token")
    user=db.get(models.User,uid)
    if not user: raise HTTPException(401,"User not found")
    return user
def public_user(u): return {"id":u.id,"name":u.name,"email":u.email}
@app.get("/")
def root(): return {"name":"CyberGuard API","status":"running","docs":"/docs"}
@app.get("/health")
def health(): return {"status":"ok"}
@app.post("/api/auth/register",status_code=201)
def register(data: schemas.RegisterIn,db: Session=Depends(get_db)):
    email=data.email.lower()
    if db.scalar(select(models.User).where(models.User.email==email)): raise HTTPException(409,"Email already registered")
    u=models.User(name=data.name,email=email,password_hash=hash_password(data.password)); db.add(u); db.commit(); db.refresh(u)
    db.add(models.Preference(user_id=u.id)); db.commit()
    return {"access_token":create_access_token(u.id),"token_type":"bearer","user":public_user(u)}
@app.post("/api/auth/login")
def login(data: schemas.LoginIn,db: Session=Depends(get_db)):
    u=db.scalar(select(models.User).where(models.User.email==data.email.lower()))
    if not u or not verify_password(data.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
    return {"access_token":create_access_token(u.id),"token_type":"bearer","user":public_user(u)}
@app.get("/api/auth/me")
def me(user=Depends(current_user)): return public_user(user)
@app.post("/api/auth/logout")
def logout(user=Depends(current_user)): return {"message":"Discard the access token on the client."}
@app.get("/api/dashboard/summary")
def dashboard(user=Depends(current_user),db: Session=Depends(get_db)):
    count=lambda model, *conds: db.scalar(select(func.count(model.id)).where(*conds)) or 0
    devices=count(models.Device,models.Device.user_id==user.id); alerts=count(models.Alert,models.Alert.user_id==user.id,models.Alert.status=="Open"); events=count(models.SecurityEvent,models.SecurityEvent.user_id==user.id)
    return {"devices":devices,"protected_devices":devices,"open_alerts":alerts,"security_events":events,"security_score":98 if not alerts else max(50,98-alerts*5)}
@app.get("/api/dashboard/activity")
def activity(user=Depends(current_user),db: Session=Depends(get_db)):
    rows=db.scalars(select(models.SecurityEvent).where(models.SecurityEvent.user_id==user.id).order_by(models.SecurityEvent.created_at.desc()).limit(10)).all()
    return [{"id":r.id,"event_type":r.event_type,"description":r.description,"severity":r.severity,"created_at":r.created_at} for r in rows]
@app.get("/api/devices")
def devices(user=Depends(current_user),db: Session=Depends(get_db)): return db.scalars(select(models.Device).where(models.Device.user_id==user.id).order_by(models.Device.id.desc())).all()
@app.post("/api/devices",status_code=201)
def add_device(data: schemas.DeviceIn,user=Depends(current_user),db: Session=Depends(get_db)):
    item=models.Device(user_id=user.id,**data.model_dump()); db.add(item); db.commit(); db.refresh(item); return item
@app.get("/api/devices/{item_id}")
def get_device(item_id:int,user=Depends(current_user),db: Session=Depends(get_db)):
    item=db.scalar(select(models.Device).where(models.Device.id==item_id,models.Device.user_id==user.id))
    if not item: raise HTTPException(404,"Device not found")
    return item
@app.patch("/api/devices/{item_id}")
def patch_device(item_id:int,data:schemas.DevicePatch,user=Depends(current_user),db: Session=Depends(get_db)):
    item=db.scalar(select(models.Device).where(models.Device.id==item_id,models.Device.user_id==user.id))
    if not item: raise HTTPException(404,"Device not found")
    for k,v in data.model_dump(exclude_unset=True).items():
        if v is not None: setattr(item,k,v)
    db.commit(); db.refresh(item); return item
@app.delete("/api/devices/{item_id}",status_code=204)
def delete_device(item_id:int,user=Depends(current_user),db: Session=Depends(get_db)):
    item=db.scalar(select(models.Device).where(models.Device.id==item_id,models.Device.user_id==user.id))
    if not item: raise HTTPException(404,"Device not found")
    db.delete(item); db.commit()
@app.get("/api/alerts")
def alerts(user=Depends(current_user),db: Session=Depends(get_db)): return db.scalars(select(models.Alert).where(models.Alert.user_id==user.id).order_by(models.Alert.created_at.desc())).all()
@app.post("/api/alerts/{item_id}/acknowledge")
def acknowledge(item_id:int,user=Depends(current_user),db: Session=Depends(get_db)):
    item=db.scalar(select(models.Alert).where(models.Alert.id==item_id,models.Alert.user_id==user.id))
    if not item: raise HTTPException(404,"Alert not found")
    item.status="Acknowledged"; db.commit(); db.refresh(item); return item
@app.get("/api/security/events")
def events(user=Depends(current_user),db: Session=Depends(get_db)): return db.scalars(select(models.SecurityEvent).where(models.SecurityEvent.user_id==user.id).order_by(models.SecurityEvent.created_at.desc()).limit(100)).all()
@app.post("/api/security/scans",status_code=201)
def demo_scan(user=Depends(current_user),db: Session=Depends(get_db)):
    event=models.SecurityEvent(user_id=user.id,event_type="Manual scan",description="Demo scan recorded. This does not inspect the computer; connect an endpoint agent for real scanning.",severity="Info")
    db.add(event); db.commit(); db.refresh(event); return {"id":event.id,"status":"completed","message":event.description,"created_at":event.created_at}
@app.get("/api/lost-devices")
def lost_devices(user=Depends(current_user),db: Session=Depends(get_db)): return db.scalars(select(models.LostDevice).where(models.LostDevice.user_id==user.id).order_by(models.LostDevice.created_at.desc())).all()
@app.post("/api/lost-devices",status_code=201)
def report_lost(data:schemas.LostDeviceIn,user=Depends(current_user),db: Session=Depends(get_db)):
    item=models.LostDevice(user_id=user.id,**data.model_dump()); db.add(item); db.commit(); db.refresh(item); return item
@app.get("/api/reports")
def reports(user=Depends(current_user),db: Session=Depends(get_db)): return db.scalars(select(models.Report).where(models.Report.user_id==user.id).order_by(models.Report.created_at.desc())).all()
@app.post("/api/reports",status_code=201)
def create_report(data:schemas.ReportIn,user=Depends(current_user),db: Session=Depends(get_db)):
    item=models.Report(user_id=user.id,**data.model_dump()); db.add(item); db.commit(); db.refresh(item); return item
@app.get("/api/settings/profile")
def profile(user=Depends(current_user)): return public_user(user)
@app.get("/api/settings/preferences")
def get_preferences(user=Depends(current_user),db: Session=Depends(get_db)):
    p=db.scalar(select(models.Preference).where(models.Preference.user_id==user.id))
    if not p: p=models.Preference(user_id=user.id); db.add(p); db.commit(); db.refresh(p)
    return {"email_notifications":p.email_notifications,"theme":p.theme}
@app.put("/api/settings/preferences")
def set_preferences(data:schemas.PreferenceIn,user=Depends(current_user),db: Session=Depends(get_db)):
    p=db.scalar(select(models.Preference).where(models.Preference.user_id==user.id))
    if not p: p=models.Preference(user_id=user.id); db.add(p)
    for k,v in data.model_dump(exclude_unset=True).items():
        if v is not None: setattr(p,k,v)
    db.commit(); db.refresh(p); return {"email_notifications":p.email_notifications,"theme":p.theme}
