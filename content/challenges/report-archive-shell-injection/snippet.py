import os
from pathlib import Path

from fastapi import FastAPI, HTTPException

app = FastAPI()

REPORTS_DIR = Path("/data/reports")
BACKUP_DIR = Path("/var/backups")


@app.post("/reports/archive")
def archive_report(name: str) -> dict:
    """Pack one finished report into a compressed backup archive."""
    cleaned = name.strip()
    if not cleaned or len(cleaned) > 128:
        raise HTTPException(status_code=400, detail="Invalid report name")

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    archive_name = f"{cleaned}.tgz"
    os.system(f"tar -czf {BACKUP_DIR}/{cleaned}.tgz {REPORTS_DIR}/{cleaned}")
    return {
        "ok": True,
        "archive": archive_name,
        "source": str(REPORTS_DIR / cleaned),
        "backup_dir": str(BACKUP_DIR),
    }
