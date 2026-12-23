from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    created_at: datetime


class SignupRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class SigninRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    category: str
    description: str
    price: int
    image_key: str


class NewsletterRequest(BaseModel):
    email: EmailStr


class NewsletterOut(BaseModel):
    id: int
    email: EmailStr
    status: str


class InquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)


class InquiryOut(BaseModel):
    id: int
    user_id: int | None
    name: str
    email: EmailStr
    message: str
    status: str = "received"
    created_at: datetime


class OrderItemCreate(BaseModel):
    product_id: int = Field(ge=1)
    quantity: int = Field(ge=1, le=99)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    customer_email: EmailStr
    shipping_address: str = Field(min_length=8, max_length=500)
    items: list[OrderItemCreate] = Field(min_length=1, max_length=50)


class OrderItemOut(BaseModel):
    product_id: int
    name: str
    unit_price: int
    quantity: int
    line_total: int


class OrderOut(BaseModel):
    id: int
    user_id: int | None
    customer_name: str
    customer_email: EmailStr
    shipping_address: str
    items: list[OrderItemOut]
    total: int
    status: str
    created_at: datetime
