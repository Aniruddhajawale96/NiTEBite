from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.models.user import UserRole


class ProfileUpdate(BaseModel):
    name: Optional[str] = None


class ProfileResponse(BaseModel):
    id: str
    phone: str
    name: Optional[str]
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AddressCreate(BaseModel):
    label: str
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    state: str
    pincode: str
    landmark: Optional[str] = None
    is_default: bool = False


class AddressUpdate(BaseModel):
    label: Optional[str] = None
    address_line1: Optional[str] = None
    address_line2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    landmark: Optional[str] = None
    is_default: Optional[bool] = None


class AddressResponse(BaseModel):
    id: str
    label: str
    address_line1: str
    address_line2: Optional[str]
    city: str
    state: str
    pincode: str
    landmark: Optional[str]
    is_default: bool
    created_at: datetime

    model_config = {"from_attributes": True}
