# NiTEBite — Kiro Agent Definitions

Each agent folder contains 3 files that tell the AI exactly who it is, what the codebase looks like, and what it needs to do next.

---

## Agents

| Agent | Folder | Responsibility |
|-------|--------|----------------|
| **Backend Dev** | `backend-dev/` | FastAPI, models, services, APIs |
| **Frontend Dev** | `frontend-dev/` | Customer-facing React/Next.js UI |
| **Admin Dev** | `admin-dev/` | Admin dashboard UI |
| **DevOps** | `devops/` | Docker, CI/CD, Nginx, deploy |
| **QA Tester** | `qa-tester/` | pytest test suite |
| **DB Architect** | `db-architect/` | Schema, Alembic migrations, seed data |

---

## File Structure Per Agent

```
.kiro/agents/<agent-name>/
├── requirements.md   ← Who this agent is, stack, coding standards, commit rules
├── context.md        ← Codebase map, what's built, key files, gotchas
└── tasks.md          ← Ordered task list with acceptance criteria
```

---

## How to Use in Kiro

When starting a Kiro session on any laptop:

1. Open the relevant agent folder for your role
2. Load `requirements.md` as context: tell Kiro _"You are the NiTEBite backend developer, read `.kiro/agents/backend-dev/requirements.md` and `context.md`"_
3. Pick your next task from `tasks.md`
4. Claim it in `TASKS.md` (repo root) first
5. Work, verify, commit

---

## Task Status Tracking
→ See `TASKS.md` at the repo root for the live task board (all agents, all features).

---

## Dependency Map

```
B-02 (Auth) ──┬──→ B-03 (Profile)
              ├──→ B-05 (Admin Menu)
              ├──→ B-09 (QR)
              └──→ A-01 (Admin Login)

B-04 (Menu) ──→ B-06 (Cart) ──→ B-07 (Orders) ──┬──→ B-08 (Coupons)
                                                  ├──→ B-10 (WebSocket)
                                                  └──→ B-11 (Analytics)
```

**Start with B-02. Everything else depends on it.**
