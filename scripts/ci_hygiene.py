#!/usr/bin/env python3
"""Repository hygiene gate for the Zyentic storefront and backend.

Runs with the Python standard library only so it can execute in CI without
installing backend dependencies. Failures report file locations and rule names
only; secret-like values are never printed.
"""

from __future__ import annotations

import json
import re
import sys
from collections.abc import Iterator
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT_REL = "scripts/ci_hygiene.py"

SKIP_DIRS = {
    ".git",
    ".idea",
    ".mypy_cache",
    ".next",
    ".output",
    ".pytest_cache",
    ".ruff_cache",
    ".tanstack",
    ".turbo",
    ".venv",
    ".vinxi",
    ".vscode",
    ".wrangler",
    "__pycache__",
    "coverage",
    "dist",
    "htmlcov",
    "node_modules",
    "venv",
}

BINARY_SUFFIXES = {
    ".db",
    ".eot",
    ".gif",
    ".gz",
    ".ico",
    ".jpeg",
    ".jpg",
    ".pdf",
    ".png",
    ".pyc",
    ".pyd",
    ".sqlite",
    ".sqlite3",
    ".ttf",
    ".webp",
    ".woff",
    ".woff2",
    ".zip",
}

REQUIRED_PATHS = (
    ".editorconfig",
    ".gitattributes",
    ".gitignore",
    ".prettierignore",
    ".prettierrc",
    ".github/workflows/ci.yml",
    "AGENTS.md",
    "CODE_OF_CONDUCT.md",
    "CONTRIBUTING.md",
    "LICENSE",
    "README.md",
    "SECURITY.md",
    "backend/.env.example",
    "backend/app/__init__.py",
    "backend/app/config.py",
    "backend/app/database.py",
    "backend/app/dependencies.py",
    "backend/app/main.py",
    "backend/app/models.py",
    "backend/app/routers/__init__.py",
    "backend/app/routers/auth.py",
    "backend/app/routers/catalog.py",
    "backend/app/routers/engagement.py",
    "backend/app/schemas.py",
    "backend/app/security.py",
    "backend/app/seed.py",
    "backend/pytest.ini",
    "backend/requirements-dev.txt",
    "backend/requirements.txt",
    "backend/tests/conftest.py",
    "backend/tests/test_auth.py",
    "backend/tests/test_config.py",
    "backend/tests/test_engagement.py",
    "backend/tests/test_health_catalog.py",
    "eslint.config.js",
    "package-lock.json",
    "package.json",
    "public/favicon.svg",
    "public/og-image.jpg",
    "public/robots.txt",
    "public/site.webmanifest",
    "scripts/ci_hygiene.py",
    "src/components/CartDrawer.tsx",
    "src/components/Footer.tsx",
    "src/components/InquiryModal.tsx",
    "src/components/Navbar.tsx",
    "src/components/WishlistDrawer.tsx",
    "src/context/AuthContext.tsx",
    "src/context/StoreContext.tsx",
    "src/lib/api.ts",
    "src/lib/products.ts",
    "src/router.tsx",
    "src/routes/__root.tsx",
    "src/routes/index.tsx",
    "src/routes/signin.tsx",
    "src/routes/signup.tsx",
    "src/styles.css",
    "tsconfig.json",
    "vite.config.ts",
    "wrangler.jsonc",
)

FORBIDDEN_PATHS = (
    ".env",
    "backend/.env",
    "bun.lock",
    "bun.lockb",
    "bunfig.toml",
    "components.json",
    "npm-shrinkwrap.json",
    "pnpm-lock.yaml",
    "src/components/ui",
    "src/hooks",
    "src/lib/utils.ts",
    "yarn.lock",
)

LOCKFILES = (
    "bun.lock",
    "bun.lockb",
    "npm-shrinkwrap.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
)

PLACEHOLDER_MARKERS = (
    "replace",
    "change-me",
    "changeme",
    "placeholder",
    "example",
    "your-",
    "<",
    "generate",
)

REQUIRED_ENV_KEYS = (
    "APP_ENV",
    "CORS_ORIGINS",
    "DATABASE_URL",
    "JWT_SECRET_KEY",
    "ACCESS_TOKEN_EXPIRE_MINUTES",
)

REQUIRED_TEST_SYMBOLS = (
    "test_signup_success",
    "test_signup_duplicate_email_returns_409",
    "test_signup_weak_password",
    "test_signin_success_and_invalid_credentials",
    "test_auth_me_requires_valid_bearer_token",
    "test_auth_me_rejects_expired_token",
    "test_health",
    "test_products_catalog_is_seeded",
    "test_newsletter",
    "test_inquiry",
    "test_order",
)

BOILERPLATE_PHRASES = (
    "lorem ipsum",
    "welcome to lovable",
    "tanstack-start-app",
    "your app name here",
)

SECRET_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("private-key", re.compile(r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----")),
    ("aws-access-key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("github-token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b")),
    ("google-api-key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("openai-key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b")),
    ("slack-token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    (
        "jwt-literal",
        re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"),
    ),
)

HREF_HASH_RE = re.compile(r"""href\s*=\s*["']#["']""")
ALERT_RE = re.compile(r"\b(?:window\.)?alert\s*\(")
CSS_REMOTE_IMPORT_RE = re.compile(r"@import\s+(?:url\()?\s*[\"']?https?://", re.IGNORECASE)
DEAD_UI_IMPORT_RE = re.compile(r"""from\s+["']@/(?:components/ui|hooks)(?:/[^"']*)?["']""")

errors: list[str] = []
checks_run = 0


def fail(message: str) -> None:
    errors.append(message)


def check(condition: bool, message: str) -> None:
    if not condition:
        fail(message)


def bump() -> None:
    global checks_run
    checks_run += 1


def is_skipped(rel: str) -> bool:
    return any(part in SKIP_DIRS for part in rel.split("/")[:-1])


def iter_text_files() -> Iterator[tuple[str, Path]]:
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if is_skipped(rel):
            continue
        if path.suffix.lower() in BINARY_SUFFIXES:
            continue
        data = path.read_bytes()
        if b"\x00" in data:
            continue
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            fail(f"{rel}: file is not valid UTF-8")
            continue
        if data.startswith(b"\xef\xbb\xbf"):
            fail(f"{rel}: UTF-8 BOM is not allowed")
        if "\r" in text:
            fail(f"{rel}: CR/CRLF line endings found; LF is required")
        if text and not text.endswith("\n"):
            fail(f"{rel}: missing trailing newline")
        yield rel, text


def read_text(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def check_required_files() -> None:
    bump()
    for rel in REQUIRED_PATHS:
        if not (ROOT / rel).is_file():
            fail(f"missing required file: {rel}")


def check_forbidden_files() -> None:
    bump()
    for rel in FORBIDDEN_PATHS:
        if (ROOT / rel).exists():
            fail(f"forbidden generated/boilerplate/private path exists: {rel}")

    present_locks = sorted(rel for rel in LOCKFILES if (ROOT / rel).is_file())
    check(
        present_locks == ["package-lock.json"],
        f"expected package-lock.json as the only lockfile, found: {present_locks or ['none']}",
    )


def check_package_manifest() -> None:
    bump()
    try:
        pkg = json.loads(read_text("package.json"))
    except json.JSONDecodeError:
        fail("package.json is not valid JSON")
        return

    check(pkg.get("private") is True, "package.json must remain private")
    check(
        str(pkg.get("packageManager", "")).startswith("npm@"),
        "package.json packageManager must pin npm",
    )

    scripts = pkg.get("scripts", {})
    for script in ("dev", "build", "lint", "typecheck"):
        check(isinstance(scripts.get(script), str), f"package.json missing script: {script}")
    check(
        "--max-warnings=0" in str(scripts.get("lint", "")),
        "package.json lint script must fail on warnings (--max-warnings=0)",
    )
    check(
        "tsc --noEmit" in str(scripts.get("typecheck", "")),
        "package.json typecheck script must run tsc --noEmit",
    )

    for section in ("dependencies", "devDependencies"):
        entries = pkg.get(section, {})
        check(isinstance(entries, dict), f"package.json {section} must be an object")
        if not isinstance(entries, dict):
            continue
        for name, version in entries.items():
            check("bun" not in name.lower(), f"package.json {section} must not depend on Bun: {name}")
            check(
                isinstance(version, str) and not version.startswith(("^", "~", "latest")),
                f"package.json {section} must pin exact version for {name}",
            )

    try:
        lock = json.loads(read_text("package-lock.json"))
    except json.JSONDecodeError:
        fail("package-lock.json is not valid JSON")
        return

    check(lock.get("lockfileVersion") == 3, "package-lock.json must use lockfileVersion 3")
    check(lock.get("name") == pkg.get("name"), "package-lock.json name must match package.json")
    root_pkg = lock.get("packages", {}).get("", {})
    check(
        root_pkg.get("dependencies") == pkg.get("dependencies"),
        "package-lock.json dependencies are out of sync with package.json",
    )
    check(
        root_pkg.get("devDependencies") == pkg.get("devDependencies"),
        "package-lock.json devDependencies are out of sync with package.json",
    )


def check_env_example() -> None:
    bump()
    entries: dict[str, str] = {}
    for lineno, raw in enumerate(read_text("backend/.env.example").splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            fail(f"backend/.env.example:{lineno}: expected KEY=VALUE")
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        entries[key] = value.strip().strip("\"'")

    for key in REQUIRED_ENV_KEYS:
        check(key in entries, f"backend/.env.example missing key: {key}")

    secret = entries.get("JWT_SECRET_KEY", "")
    lowered = secret.lower()
    check(
        any(marker in lowered for marker in PLACEHOLDER_MARKERS),
        "backend/.env.example JWT_SECRET_KEY must be an explicit placeholder",
    )
    check(
        len(secret) >= 16 and " " not in secret,
        "backend/.env.example JWT_SECRET_KEY placeholder must be a single long token",
    )
    check(not lowered.startswith("eyj"), "backend/.env.example must not contain a JWT")

    for key, value in entries.items():
        upper = key.upper()
        if any(part in upper for part in ("SECRET", "PASSWORD", "PRIVATE", "API_KEY")):
            check(
                any(marker in value.lower() for marker in PLACEHOLDER_MARKERS),
                f"backend/.env.example {key} must be a placeholder, not a credential",
            )


def check_backend_requirements_and_tests() -> None:
    bump()
    requirements = read_text("backend/requirements.txt").lower()
    for name in ("fastapi", "sqlalchemy", "pydantic", "pydantic-settings", "email-validator", "pyjwt", "pwdlib"):
        check(name in requirements, f"backend/requirements.txt missing dependency: {name}")

    dev_requirements = read_text("backend/requirements-dev.txt").lower()
    for name in ("pytest", "httpx2", "requirements.txt"):
        check(name in dev_requirements, f"backend/requirements-dev.txt missing entry: {name}")

    test_sources = "\n".join(
        path.read_text(encoding="utf-8")
        for path in sorted((ROOT / "backend/tests").glob("test_*.py"))
    )
    for symbol in REQUIRED_TEST_SYMBOLS:
        check(symbol in test_sources, f"backend tests missing coverage marker: {symbol}")


def check_ci_workflow() -> None:
    bump()
    ci = read_text(".github/workflows/ci.yml")
    jobs: list[dict[str, str | None]] = []
    in_jobs = False
    current: dict[str, str | None] | None = None

    for line in ci.splitlines():
        if line.startswith("jobs:"):
            in_jobs = True
            continue
        if not in_jobs:
            continue
        if line and not line.startswith(" "):
            break
        job_match = re.match(r"^  ([A-Za-z0-9_-]+):\s*$", line)
        if job_match:
            current = {"id": job_match.group(1), "name": None}
            jobs.append(current)
            continue
        name_match = re.match(r"^    name:\s*(.+?)\s*$", line)
        if name_match and current is not None and current["name"] is None:
            current["name"] = name_match.group(1).strip("\"'")

    check(len(jobs) == 3, f"CI workflow must define exactly 3 jobs, found {len(jobs)}")
    job_names = {str(job["name"]) for job in jobs if job["name"]}
    expected_names = {"Repository hygiene", "Frontend checks", "Backend tests"}
    check(
        job_names == expected_names,
        f"CI job names must be exactly {sorted(expected_names)}, found {sorted(job_names)}",
    )
    for needle in (
        "pull_request:",
        "python scripts/ci_hygiene.py",
        "npm ci",
        "npm run lint",
        "npm run typecheck",
        "npm run build",
        "pytest",
    ):
        check(needle in ci, f"CI workflow missing required command/config: {needle}")


def check_frontend_invariants(texts: dict[str, str]) -> None:
    bump()
    css_files = [rel for rel in texts if rel.startswith("src/") and rel.endswith(".css")]
    for rel in css_files:
        check(
            CSS_REMOTE_IMPORT_RE.search(texts[rel]) is None,
            f"{rel}: remote CSS @import (for example Google Fonts) is not allowed",
        )

    root_route = texts.get("src/routes/__root.tsx", "")
    check("fonts.googleapis.com/css2" in root_route, "root route must load Google Fonts via a <link>")
    check("fonts.gstatic.com" in root_route, "root route must preconnect to fonts.gstatic.com")
    for needle in ("og:title", "og:description", "twitter:card", "manifest", "favicon.svg"):
        check(needle in root_route, f"root route metadata missing: {needle}")

    auth_context = texts.get("src/context/AuthContext.tsx", "")
    for needle in ("localStorage", ".me(", "signOut"):
        check(needle in auth_context, f"AuthContext missing required session behavior: {needle}")

    for rel, text in texts.items():
        if not rel.startswith("src/"):
            continue
        if HREF_HASH_RE.search(text):
            fail(f"{rel}: placeholder href=\"#\" link found")
        if ALERT_RE.search(text):
            fail(f"{rel}: browser alert() call found")
        if DEAD_UI_IMPORT_RE.search(text):
            fail(f"{rel}: import from removed dead UI scaffolding found")


def check_docs(texts: dict[str, str]) -> None:
    bump()
    readme = texts.get("README.md", "")
    for needle in (
        "## Architecture",
        "## Authentication flow",
        "## API reference",
        "/api/auth/signup",
        "/api/auth/signin",
        "/api/auth/me",
        "JWT_SECRET_KEY",
        "CORS_ORIGINS",
        "DATABASE_URL",
        "/api/newsletter",
        "/api/inquiries",
        "/api/orders",
        "pytest",
    ):
        check(needle in readme, f"README.md missing required documentation: {needle}")

    for name in ("CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md", "AGENTS.md"):
        check(len(texts.get(name, "").strip()) > 100, f"{name} must contain substantive guidance")


def check_content_hygiene(rel: str, text: str) -> None:
    if rel == SCRIPT_REL:
        return

    lowered = text.lower()
    for phrase in BOILERPLATE_PHRASES:
        if phrase in lowered:
            fail(f"{rel}: boilerplate text found ({phrase!r})")

    for lineno, line in enumerate(text.splitlines(), start=1):
        stripped = line.rstrip()
        if stripped.startswith("<<<<<<< ") or stripped == "=======" or stripped.startswith(">>>>>>> "):
            fail(f"{rel}:{lineno}: merge conflict marker found")
        for rule_name, pattern in SECRET_PATTERNS:
            if pattern.search(line):
                fail(f"{rel}:{lineno}: possible secret detected (rule: {rule_name})")


def main() -> int:
    texts: dict[str, str] = {}
    for rel, _path in iter_text_files():
        texts[rel] = read_text(rel)

    check_required_files()
    check_forbidden_files()
    check_package_manifest()
    check_env_example()
    check_backend_requirements_and_tests()
    check_ci_workflow()
    check_frontend_invariants(texts)
    check_docs(texts)

    for rel, text in texts.items():
        check_content_hygiene(rel, text)

    if errors:
        for message in errors:
            print(f"[FAIL] {message}")
        print(f"\nRepository hygiene failed with {len(errors)} issue(s).")
        return 1

    print(
        "Repository hygiene passed: "
        f"{checks_run} check groups, {len(texts)} text files checked (UTF-8, LF, no BOM, "
        "trailing newline, no conflict markers, no secret-like content)."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
