import os
import sqlite3
from contextlib import contextmanager

DEFAULT_DB_PATH = os.environ.get("DATABASE_PATH", os.path.join(os.path.dirname(__file__), "bookings.db"))


@contextmanager
def get_connection(db_path: str | None = None):
    target = db_path or DEFAULT_DB_PATH
    os.makedirs(os.path.dirname(os.path.abspath(target)), exist_ok=True)
    conn = sqlite3.connect(target)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db(db_path: str | None = None):
    with get_connection(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reference TEXT UNIQUE NOT NULL,
                service_id TEXT NOT NULL,
                service_name TEXT NOT NULL,
                fullness TEXT,
                length TEXT,
                booking_date TEXT NOT NULL,
                booking_time TEXT NOT NULL,
                location TEXT NOT NULL,
                hairpiece TEXT NOT NULL,
                notes TEXT,
                client_name TEXT NOT NULL,
                client_phone TEXT NOT NULL,
                client_email TEXT NOT NULL,
                total_amount INTEGER NOT NULL,
                deposit_amount INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'confirmed',
                created_at TEXT NOT NULL
            )
            """
        )
