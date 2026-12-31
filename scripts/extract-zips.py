#!/usr/bin/env python3
"""Safely extract and validate the five storefront ZIP archives."""

from pathlib import __file__ as _file
from pathlib import Path
import json
import os
import shutil
import stat
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
TEMP_ROOT = ROOT / ".tmp-extract"
SITES = ROOT / "sites"

ARCHIVES = {
    "epic": {
        "archive": "nextjs-ecommerce-starter-main.zip",
        "destination": "epic-storefront",
        "package_name": "nextjs-ecommerce-starter",
        "readme": "README.md",
    },
    "medusa": {
        "archive": "nextjs-starter-medusa-main.zip",
        "destination": "medusa-storefront",
        "package_name": "medusa-next",
        "readme": "README.md",
    },
    "hydrogen": {
        "archive": "hydrogen-main.zip",
        "destination": "hydrogen-storefront",
        "package_name": "hydrogen-preview-monorepo",
        "readme": "README.md",
    },
    "saleor": {
        "archive": "storefront-main.zip",
        "destination": "saleor-storefront",
        "package_name": "saleor-storefront",
        "readme": "README.md",
    },
    "nextshopkit": {
        "archive": "template-shop-starter-main.zip",
        "destination": "nextshopkit-storefront",
        "package_name": "nextshopkit-starter",
        "readme": "README.md",
    },
}


def entry_mode(external_attr: int) -> int:
    return (external_attr >> 16) & 0xFFFF


def reject_unsafe_entry(name: str, external_attr: int) -> None:
    path = Path(name)
    if path.is_absolute() or ".." in path.parts:
        raise ValueError(f"unsafe ZIP path: {name}")
    if stat.S_ISCHR(entry_mode(external_attr)) or stat.S_ISBLK(entry_mode(external_attr)):
        raise ValueError(f"device entry is not allowed: {name}")


def extract_archive(archive: Path, temp_dir: Path) -> Path:
    with zipfile.ZipFile(archive) as zf:
        seen = set()
        links = []
        for info in zf.infolist():
            reject_unsafe_entry(info.filename, info.external_attr)
            normalized = info.filename.rstrip("/")
            if normalized in seen:
                raise ValueError(f"duplicate ZIP entry: {info.filename}")
            seen.add(normalized)
            if stat.S_ISLNK(entry_mode(info.external_attr)):
                links.append(info)
        for info in zf.infolist():
            if info not in links:
                zf.extract(info, temp_dir)
        root = temp_dir.resolve()
        for info in links:
            link_path = temp_dir / info.filename
            target = zf.read(info).decode("utf-8")
            target_path = Path(target)
            if target_path.is_absolute():
                raise ValueError(f"absolute symbolic link is not allowed: {info.filename}")
            resolved = (link_path.parent / target_path).resolve(strict=False)
            if resolved != root and root not in resolved.parents:
                raise ValueError(f"symbolic link escapes extraction root: {info.filename}")
            link_path.parent.mkdir(parents=True, exist_ok=True)
            os.symlink(target, link_path)

    entries = [entry for entry in temp_dir.iterdir() if entry.name != "__MACOSX"]
    if len(entries) == 1 and entries[0].is_dir():
        return entries[0]
    return temp_dir


def validate_application(app: Path, spec: dict) -> None:
    if not app.is_dir() or not any(app.iterdir()):
        raise ValueError("extracted application is empty")
    package_file = app / "package.json"
    readme_file = app / spec["readme"]
    if not package_file.is_file():
        raise ValueError("package.json is missing")
    if not readme_file.is_file():
        raise ValueError(f"{spec['readme']} is missing")
    package = json.loads(package_file.read_text(encoding="utf-8"))
    if package.get("name") != spec["package_name"]:
        raise ValueError(
            f"package identity mismatch: expected {spec['package_name']}, "
            f"got {package.get('name')}"
        )
    if not package.get("scripts"):
        raise ValueError("package.json has no scripts")
    if not (app / "src").is_dir() and not (app / "app").is_dir() and not (app / "templates").is_dir():
        raise ValueError("application source directory is missing")


def main() -> int:
    TEMP_ROOT.mkdir(exist_ok=True)
    SITES.mkdir(exist_ok=True)
    failures = []
    for site_id, spec in ARCHIVES.items():
        archive = ROOT / spec["archive"]
        destination = SITES / spec["destination"]
        print(f"[{site_id}] validating {archive.name}")
        if not archive.is_file():
            failures.append(f"{site_id}: archive missing")
            continue
        if destination.exists():
            failures.append(f"{site_id}: destination already exists")
            continue
        temp_dir = Path(tempfile.mkdtemp(prefix=f"{site_id}-", dir=TEMP_ROOT))
        try:
            extracted = extract_archive(archive, temp_dir)
            validate_application(extracted, spec)
            os.rename(extracted, destination)
            archive.unlink()
            print(f"[{site_id}] extracted and validated; removed {archive.name}")
        except Exception as error:
            failures.append(f"{site_id}: {error}")
            print(f"[{site_id}] FAILED: {error}")
        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)
    if failures:
        print("\nExtraction failures:")
        for failure in failures:
            print(f"- {failure}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
