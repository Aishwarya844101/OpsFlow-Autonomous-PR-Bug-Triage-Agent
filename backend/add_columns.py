from sqlalchemy import text
from app.config.database import engine

with engine.begin() as conn:
    conn.execute(text("""
        ALTER TABLE bugs
        ADD COLUMN IF NOT EXISTS category VARCHAR(100),
        ADD COLUMN IF NOT EXISTS priority VARCHAR(20),
        ADD COLUMN IF NOT EXISTS fix_suggestions TEXT,
        ADD COLUMN IF NOT EXISTS suggested_team VARCHAR(100),
        ADD COLUMN IF NOT EXISTS suggested_role VARCHAR(100),
        ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Open';
    """))

print("All columns added successfully!")
