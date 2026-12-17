from pydantic import BaseModel, EmailStr, Field
class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
class LoginIn(BaseModel):
    email: EmailStr
    password: str
class DeviceIn(BaseModel):
    name: str
    device_type: str = "Computer"
    os: str = "Unknown"
    ip_address: str = "Unknown"
class DevicePatch(BaseModel):
    name: str | None = None
    status: str | None = None
class LostDeviceIn(BaseModel):
    device_name: str
    description: str = ""
    contact_info: str = ""
class ReportIn(BaseModel):
    title: str = "Security report"
    report_type: str = "Security summary"
class PreferenceIn(BaseModel):
    email_notifications: bool | None = None
    theme: str | None = None
