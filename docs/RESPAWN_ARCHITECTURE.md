# Respawn Architecture — Day 1 Foundation

Respawn remains a modular monolith for the MVP. The current React/Vite frontend and Express/Prisma backend are retained while FlowSpace-specific product modules are replaced incrementally.

## Application modules

- Authentication and user preferences
- Goals and roadmap versions
- Quest lifecycle and deterministic scheduling
- Evidence submissions and verification adapters
- Familiar state, dialogue and evolution
- Server-authoritative gamification
- Boss Fight engine
- Respawn recovery plans
- Oracle forecasting and activity events
- Party relationships and notifications
- Entitlements

## Persistence model

The target schema is organized around `User`, `Goal`, `Roadmap`, `RoadmapVersion`, `Quest`, `QuestDependency`, `QuestAttempt`, `EvidenceSubmission`, `VerificationResult`, `Familiar`, `XPTransaction`, `Achievement`, `Boss`, `BossAttempt`, `ActivityEvent`, `Friendship`, `AccountabilityRelationship`, `NotificationPreference`, `NotificationDelivery`, `Subscription`, `Entitlement`, and `AIUsageLog`.

All private records require an owning user. XP uses an idempotency key. Roadmaps are versioned so recovery changes preserve history. Evidence metadata belongs in the database; evidence files belong in private object storage when configured.

## Provider boundaries

AI, multimodal verification, storage, notifications and payments will be accessed through server-side adapters. When credentials are absent, deterministic fallback behavior is clearly labelled and never presented as live AI or production delivery.
