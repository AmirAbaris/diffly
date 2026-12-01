from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(320), unique=True)
    display_name: Mapped[str] = mapped_column(String(120))


def find_user_by_email(db: Session, email: str) -> User | None:
    """Return the account registered under this email, if one exists."""
    normalized = email.strip().lower()
    if "@" not in normalized:
        return None

    everyone = db.query(User).all()
    for user in everyone:
        if user.email == normalized:
            return user
    return None


def email_is_registered(db: Session, email: str) -> bool:
    return find_user_by_email(db, email) is not None
