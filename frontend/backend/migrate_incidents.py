
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "buildsafe.db"

conn = sqlite3.connect(DB_PATH)

try:
    conn.execute("PRAGMA foreign_keys = OFF")
    conn.execute("BEGIN")

    # Create new table with proper relationships
    conn.execute("""
        CREATE TABLE incidents_new (
            id INTEGER PRIMARY KEY,
            site VARCHAR,
            zone VARCHAR,
            title VARCHAR NOT NULL,
            description TEXT,
            worker_id VARCHAR,
            event_id VARCHAR,
            incident_type VARCHAR,
            injury_level VARCHAR,
            medical_expenses FLOAT DEFAULT 0.0,
            property_damage FLOAT DEFAULT 0.0,
            evidence VARCHAR,
            severity VARCHAR,
            status VARCHAR,
            incident_date DATETIME NOT NULL,
            created_at DATETIME NOT NULL,

            FOREIGN KEY (worker_id)
                REFERENCES workers(worker_id),

            FOREIGN KEY (event_id)
                REFERENCES safety_events(event_id)
        )
    """)

    # Preserve all existing records
    conn.execute("""
        INSERT INTO incidents_new (
            id, site, zone, title, description,
            worker_id, event_id, incident_type, injury_level,
            medical_expenses, property_damage, evidence,
            severity, status, incident_date, created_at
        )
        SELECT
            id, site, zone, title, description,
            worker_id, event_id, incident_type, injury_level,
            medical_expenses, property_damage, evidence,
            severity, status, incident_date, created_at
        FROM incidents
    """)

    conn.execute("DROP TABLE incidents")
    conn.execute(
        "ALTER TABLE incidents_new RENAME TO incidents"
    )

    conn.execute("""
        CREATE INDEX IF NOT EXISTS ix_incidents_id
        ON incidents(id)
    """)

    conn.commit()
    print("Migration completed successfully!")

except Exception as error:
    conn.rollback()
    print("Migration failed:", error)

finally:
    conn.execute("PRAGMA foreign_keys = ON")
    conn.close()

# Verify migration using a fresh connection
check = sqlite3.connect(DB_PATH)

print("Incident count:",
      check.execute("SELECT COUNT(*) FROM incidents").fetchone())

print("Foreign Keys:",
      check.execute(
          "PRAGMA foreign_key_list(incidents)"
      ).fetchall())

print("Foreign Key errors:",
      check.execute("PRAGMA foreign_key_check").fetchall())

check.close()
