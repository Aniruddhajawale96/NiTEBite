"""add_order_type_and_payment_method

Revision ID: 1bf695bb919b
Revises: b9928685298e
Create Date: 2026-12-17 22:49:09.292831

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '1bf695bb919b'
down_revision: Union[str, None] = 'b9928685298e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    ordertype_enum = sa.Enum('DELIVERY', 'PICKUP', name='ordertype')
    paymentmethod_enum = sa.Enum('UPI', 'CARD', 'COD', name='paymentmethod')
    ordertype_enum.create(op.get_bind(), checkfirst=True)
    paymentmethod_enum.create(op.get_bind(), checkfirst=True)

    op.add_column(
        'orders',
        sa.Column('order_type', ordertype_enum, nullable=False, server_default='DELIVERY'),
    )
    op.add_column(
        'orders',
        sa.Column('payment_method', paymentmethod_enum, nullable=False, server_default='COD'),
    )
    op.alter_column(
        'orders',
        'delivery_address_id',
        existing_type=sa.VARCHAR(length=36),
        nullable=True,
    )


def downgrade() -> None:
    op.alter_column(
        'orders',
        'delivery_address_id',
        existing_type=sa.VARCHAR(length=36),
        nullable=False,
    )
    op.drop_column('orders', 'payment_method')
    op.drop_column('orders', 'order_type')
    sa.Enum('UPI', 'CARD', 'COD', name='paymentmethod').drop(op.get_bind(), checkfirst=True)
    sa.Enum('DELIVERY', 'PICKUP', name='ordertype').drop(op.get_bind(), checkfirst=True)
