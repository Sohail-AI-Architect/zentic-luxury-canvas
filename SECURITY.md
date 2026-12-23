# Security Policy

## Supported versions

The `main` branch is the supported version of this project. Security fixes are
applied there and released through normal commits.

## Reporting a vulnerability

Please do not open a public issue for security problems. Use the repository's
**Security → Report a vulnerability** flow (GitHub private vulnerability
reporting) with:

- a description of the issue and its impact;
- steps to reproduce or a proof of concept that does not contain live secrets;
- any suggested remediation.

You can expect an initial acknowledgement within a few business days. Please
give maintainers a reasonable window to investigate and ship a fix before any
public disclosure.

## Security model

- Passwords are hashed with Argon2 through `pwdlib` and are never stored,
  logged, or returned in plaintext.
- Authentication uses signed HS256 JWTs with an expiry. The signing secret is
  read from `JWT_SECRET_KEY`; it is never committed and has no production
  default.
- In local development and tests only, an unset `JWT_SECRET_KEY` produces an
  ephemeral per-process random secret. Production mode refuses to start
  without a strong explicit secret.
- Public API responses omit `hashed_password` and any credential material.
- Order totals are calculated on the server from the product catalog; client
  supplied prices are ignored.
- Browser storage holds the JWT, bag, and wishlist for storefront convenience.
  Do not put sensitive personal data in localStorage.
- Never commit `backend/.env`, database files, or credentials. Report exposed
  secrets immediately and rotate them.
