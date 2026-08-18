# Architecture Decisions

## Stack

I chose React + Vite for the public/owner UI, Express for the API, MongoDB/Mongoose for persistence, and JWT for the small owner-only auth layer. This stays close to the MERN shape requested in the brief and keeps the implementation easy to explain in an interview.

## Configuration is immutable by version

The brief requires that owner edits appear without redeployment but must not break a homeowner who is already mid-flow. I therefore never update the active configuration document in place. Publishing creates the next integer `config_version`. The public estimator receives one version, and lead submission calculates against that exact version. This makes a mid-flow session deterministic and also preserves an audit trail for historical leads.

## Calculation formula

The estimate uses the current configuration and answers:

1. `basePerSqft = material.rate_per_sqft + layers.tear_off_per_sqft`
2. `wasteAdjusted = roof_area * basePerSqft * (1 + waste_factor)`
3. `adjusted = wasteAdjusted * pitch.multiplier * stories.multiplier`
4. `midpoint = adjusted + permit_flat_fee`
5. `low = midpoint * (1 - range_spread_pct / 100)`
6. `high = midpoint * (1 + range_spread_pct / 100)`

Low/high values are rounded to whole dollars. This is an explicit estimate formula rather than an attempt to reverse-engineer the client's historical numbers, which the brief explicitly says not to reproduce exactly.

## Seed-data questions

The historical lead containing `slate_natural`, `chimney_count`, and `gutter_replace` does not match the supplied version-3 configuration. I kept that record as historical data rather than inventing missing configuration. The live estimator uses the supplied version-3 question set.

## Contact fields

Name, phone and email are configuration data too. They are returned from the database as `contactFields`, so their labels and required state are not hardcoded into the estimator UI.

## What I did not build

I did not implement CSV export, outbound webhooks, adding arbitrary new question types, or a full configuration-history screen. They are optional stretch goals. The priority was a reliable core flow, usable owner editing, authentication, validation, version safety and deployment readiness.

I also did not add a complex role/permission system because the brief only asks for a basic owner login and explicitly says this is not a security exercise.

## Questions for Dale

Before a real production build I would confirm:
- Is the estimate intended to be a replacement-only estimate, or should repairs/add-ons be included?
- Should the permit fee and waste factor apply to every roof type?
- Is the 12% range spread a business rule or just a temporary approximation?
- Should leads require email, or is phone the only mandatory contact field?
- What retention/privacy rules apply to homeowner contact information?
- Who should have permission to publish pricing changes?
- Should a published configuration be reversible from the owner UI?

## If I had another week

I would add calculation unit/integration tests, configuration version history with diff/revert, CSV export, webhook retries and delivery logs, better owner validation, rate-change audit metadata, and production-grade observability/rate limiting.
