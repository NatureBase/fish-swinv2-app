from pathlib import Path

def load_labels(path: str) -> list[str]:
    p = Path(path)
    text = p.read_text(encoding="utf-8")
    labels = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not labels:
        raise ValueError(f"labels file is empty: {path}")
    return labels
