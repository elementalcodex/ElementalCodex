# Development principles

- ElementalCodex is an educational platform promoting coexistence and symbiosis between natural and artificial intelligence.
- Prioritize readable, maintainable, modular code suitable for educational use.
- Preserve existing functionality unless explicitly authorized to change it.
- Develop incrementally rather than undertaking large rewrites.
- Preserve accessibility, responsive design and the established visual identity.

# Technical standards

- Maintain the existing SCSS and BEM conventions.
- Preserve separation between simulation engines, interface controllers and configuration data.
- Use p5.js instance mode for simulations.
- Prefer reusable components over duplicated implementations.
- Establish regression tests before significant refactoring.
- Avoid unnecessary dependencies.
- Never manually edit compiled CSS.

# Development workflow

1. Inspect the relevant files.
2. Explain the proposed implementation and affected files.
3. Obtain approval before implementation.
4. Implement only the approved changes.
5. Run appropriate builds and tests.
6. Review the Git diff.
7. Report changes, test results, limitations and remaining concerns.
8. Wait for approval before committing or pushing.

# Restrictions

- Never commit or push without explicit approval.
- Never install dependencies without approval.
- Never modify licensing information without approval.
- Never introduce unapproved mythology or architectural decisions.
- Distinguish verified facts from assumptions.
- Do not claim successful testing unless tests were actually performed.
