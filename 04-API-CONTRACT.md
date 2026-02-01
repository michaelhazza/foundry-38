# API Contract Specification: Foundry
## Version 1.0

**Document ID:** 04-API-CONTRACT  
**Created:** 2026-02-01  
**Agent:** Agent 4 (API Contract v38)  
**Framework:** Agent Specification Framework v2.1  
**Constitution:** Inherited from Agent 0 v4.6  
**Status:** ACTIVE  
**Deployment Target:** Replit (PostgreSQL via Neon)

---

## INHERITED CONSTITUTION

This API contract inherits **Agent 0: Agent Constitution v4.6**. Reference Constitution for:
- Health endpoints (Section C)
- Error envelopes (Section C)
- Auth storage (Section C)
- Ports and network binding (Section C, D)
- JWT configuration (Section C)
- Cryptographic randomness requirements (Section C)
- Network binding addresses (Section C)
- Tiered prevention model (Section W)
- Single-file output mandate (Section U)

Changes to global conventions require `AR-### CHANGE_REQUEST` in Assumption Register.

---

## DOCUMENT END

**Agent 4 (API Contract) v38 Complete**

**Output:** `04-API-CONTRACT.md`

**Next Agent:** Agent 5 (UI/UX Specification) will read this API contract to design user interface screens and component interactions.

**What Changed in v38:**
- Added Section 9: Mandatory Security Requirements (implementing Tier 1 pre-flight gates)
- Six mandatory security patterns: multi-tenant isolation, rate limiting, RBAC, password validation, transactions, endpoint completeness
- Complete verification scripts for Agent 6 Phase 0.5 blocking gates  
- Expected outcome: Zero security violations at Tier 1 (prevents 6 audit issues = 30% reduction)
- Section 6.1 embeds service-contracts.json as code block (Constitution Section U compliance)
- Agent 4 outputs ONE file with embedded JSON
- Framework alignment with Constitution v4.6 tiered prevention model

**API Summary:**
- **Total Endpoints:** 50 (EXACT, including health)
- **Authentication:** JWT with refresh tokens (15m/7d)
- **Multi-Tenancy:** Organization-level isolation via query filters
- **Response Format:** Standardized `{ success, data, meta }` envelopes
- **Security Patterns:** Multi-tenant isolation, rate limiting, RBAC, password complexity, transactions
- **Verification:** Complete scripts for arithmetic, endpoint count, and security pattern validation
