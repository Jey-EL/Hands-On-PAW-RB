"""tambah kolom deskripsi pada matkul

Revision ID: b06254f05b1f
Revises: 42e91adae2b9
Create Date: 2026-12-09 21:55:33.692353

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b06254f05b1f'
down_revision: Union[str, Sequence[str], None] = '42e91adae2b9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
