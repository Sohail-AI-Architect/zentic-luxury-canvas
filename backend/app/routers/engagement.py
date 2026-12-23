from __future__ import annotations

import json
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_optional_user
from app.models import Inquiry, NewsletterSubscriber, Order, Product, User
from app.schemas import (
    InquiryCreate,
    InquiryOut,
    NewsletterOut,
    NewsletterRequest,
    OrderCreate,
    OrderItemOut,
    OrderOut,
)

router = APIRouter(prefix="/api", tags=["engagement"])


@router.post(
    "/newsletter",
    response_model=NewsletterOut,
    status_code=status.HTTP_201_CREATED,
)
def subscribe_newsletter(
    payload: NewsletterRequest,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
) -> NewsletterOut:
    email = payload.email.strip().lower()
    existing = db.scalar(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == email)
    )
    if existing is not None:
        if current_user is not None and existing.user_id is None:
            existing.user_id = current_user.id
            db.commit()
        response.status_code = status.HTTP_200_OK
        return NewsletterOut(
            id=existing.id,
            email=existing.email,
            status="already_subscribed",
        )

    subscriber = NewsletterSubscriber(
        email=email,
        user_id=current_user.id if current_user is not None else None,
    )
    db.add(subscriber)
    db.commit()
    db.refresh(subscriber)
    return NewsletterOut(id=subscriber.id, email=subscriber.email, status="subscribed")


@router.post(
    "/inquiries",
    response_model=InquiryOut,
    status_code=status.HTTP_201_CREATED,
)
def create_inquiry(
    payload: InquiryCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
) -> InquiryOut:
    inquiry = Inquiry(
        user_id=current_user.id if current_user is not None else None,
        name=" ".join(payload.name.split()),
        email=payload.email.strip().lower(),
        message=payload.message.strip(),
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return InquiryOut(
        id=inquiry.id,
        user_id=inquiry.user_id,
        name=inquiry.name,
        email=inquiry.email,
        message=inquiry.message,
        status="received",
        created_at=inquiry.created_at,
    )


@router.post(
    "/orders",
    response_model=OrderOut,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
) -> OrderOut:
    requested_quantities: dict[int, int] = defaultdict(int)
    for item in payload.items:
        requested_quantities[item.product_id] += item.quantity

    too_many = [pid for pid, quantity in requested_quantities.items() if quantity > 99]
    if too_many:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Each item is limited to 99 units per order.",
        )

    product_ids = sorted(requested_quantities)
    products = {
        product.id: product
        for product in db.scalars(select(Product).where(Product.id.in_(product_ids))).all()
    }
    missing = [str(pid) for pid in product_ids if pid not in products]
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown product id(s): {', '.join(missing)}.",
        )

    order_items = []
    total = 0
    for product_id in product_ids:
        product = products[product_id]
        quantity = requested_quantities[product_id]
        line_total = product.price * quantity
        total += line_total
        order_items.append(
            OrderItemOut(
                product_id=product.id,
                name=product.name,
                unit_price=product.price,
                quantity=quantity,
                line_total=line_total,
            )
        )

    order = Order(
        user_id=current_user.id if current_user is not None else None,
        customer_name=" ".join(payload.customer_name.split()),
        customer_email=payload.customer_email.strip().lower(),
        shipping_address=" ".join(payload.shipping_address.split()),
        items_json=json.dumps([item.model_dump() for item in order_items]),
        total=total,
        status="pending",
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    return OrderOut(
        id=order.id,
        user_id=order.user_id,
        customer_name=order.customer_name,
        customer_email=order.customer_email,
        shipping_address=order.shipping_address,
        items=order_items,
        total=order.total,
        status=order.status,
        created_at=order.created_at,
    )
