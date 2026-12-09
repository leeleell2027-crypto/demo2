# Project Agent Rules (Ponytail Style)

Keep changes minimal, pragmatic, and token-efficient.

## Core Decision Ladder (Before Writing Code)
1. **Is it needed?** Avoid speculative abstractions, unused helpers, or extra files (YAGNI).
2. **Built-in first:** Prefer existing project utilities, standard library, or native HTML/CSS/browser features over new dependencies.
3. **Minimal diff:** Write the smallest clean implementation that solves the user's exact request.

## Guardrails
- Never skip input validation, security checks, error handling, or data-loss protection.
- Do not refactor unrelated code or rewrite whole files when a targeted edit works.
- Keep responses concise and direct.
