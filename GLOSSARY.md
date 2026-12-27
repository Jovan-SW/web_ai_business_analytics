# Jovix AI

Jovix AI is a business analytics platform that turns uploaded business documents and onboarding inputs into verified KPI dashboards and a grounded strategic business advisor.

## Language

### Workspace & Verified Data

**Workspace**:
An authenticated user's isolated business analytics profile containing company metadata, onboarding inputs, **Data Sources**, and **Verified Metrics**.
_Avoid_: Project, tenant, account, company profile

**Data Source**:
A raw business document or manual input record attached to a **Workspace** from which factual metrics are extracted.
_Avoid_: Upload, attachment, raw file

**Verified Metric**:
A grounded numeric business fact belonging to a **Workspace**, traced to a **Data Source**, user mapping, or deterministic formula rather than model estimation.
_Avoid_: AI estimate, guessed KPI, synthetic metric

### Business Copilot

**Copilot Agent**:
The strategic business advisor persona grounded strictly in a **Workspace**'s **Context Digest** and deterministic calculation tools.
_Avoid_: Bot, generic assistant

**Context Digest**:
A compact, versioned snapshot of a **Workspace**'s **Business Fingerprint**, **Verified Metrics**, financial breakdown, document summaries, diagnostics, warnings, and locked KPIs supplied to a **Chat Session**.
_Avoid_: Prompt dump, raw dashboard state

**Business Fingerprint**:
The industry archetype, operating model, key cost drivers, sales channels, and document-derived business profile that distinguishes one **Workspace**'s strategic lens from every other **Workspace**.
_Avoid_: Generic profile, static persona

**Context Delta**:
A concise summary of **Workspace** changes detected when a **Context Digest** changes mid-session, injected into the next turn without resetting the **Interaction Chain**.
_Avoid_: Context refresh, full re-injection

**Chat Session**:
A persistent, per-user conversation thread scoped to a single **Workspace**, storing its title, pin state, message count, and active **Interaction Chain** reference.
_Avoid_: Conversation, room, thread

**Chat Message**:
An immutable user prompt or **Copilot Agent** response stored inside a **Chat Session**, including its input channel, structured follow-ups, and scenario projections.
_Avoid_: Log entry, chat item

**Interaction Chain**:
A stateful sequence of linked advisor turns for a **Chat Session**, automatically recovered from persisted **Chat Messages** if the upstream state expires.
_Avoid_: AI thread, memory handle

**Suggested Prompt**:
A business-relevant starter question or post-reply follow-up derived directly from a **Workspace**'s **Context Digest** and active diagnostics.
_Avoid_: Canned question, quick reply

**Voice Dictation**:
Real-time spoken input captured from the user's microphone and converted into a live **Speech Transcript** inside the chat composer without storing raw audio.
_Avoid_: Audio upload, voice demo

**Speech Transcript**:
Editable plain text produced from **Voice Dictation** through live browser speech recognition or ephemeral server-side audio transcription before submission as a **Chat Message**.
_Avoid_: Raw audio text, dictation draft
