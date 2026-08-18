# AI Usage Log

AI tools were used during this assignment for scaffolding, implementation suggestions, debugging ideas and documentation review.

## Where AI helped

- Generated an initial React/Express/Mongoose project structure.
- Suggested component boundaries for the dynamic estimator and owner editor.
- Helped draft validation and JWT middleware patterns.
- Reviewed the configuration-version approach and identified immutable snapshots as the safer solution for mid-flow users.
- Helped turn the task requirements into README and architecture documentation.

## One weak AI output and what I changed

An initial approach treated the current configuration as a single mutable database document. That would allow an owner edit to change the calculation context for a homeowner who had already loaded the estimator. I rejected that approach and implemented immutable configuration versions instead. The lead submission carries the version it started from, and the server calculates using that exact version.

## My responsibility

I reviewed and substantially reworked the generated structure, especially the calculation service, configuration versioning, lead persistence, validation, owner publishing flow, and the documentation. I also kept the implementation deliberately within the mandatory scope rather than adding unfinished stretch features.

The final code should be treated as code I own and can explain or modify in the live interview.
