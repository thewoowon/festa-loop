# FESTA Loop — Claude Code Blueprint

## 0. Document Purpose

This blueprint is the single source of truth for building **FESTA Loop**, a data-driven festival planning iteration platform for Korean local governments.

The goal is not to build a generic CMS, nor a tourist-facing recommendation app. The goal is to build a **planning-validation-collaboration-archiving workspace** that helps festival teams move from intuition-based planning to repeatable, data-assisted decision-making.

This document is written so Claude Code can start implementation immediately with minimal ambiguity.

---

# 1. Product Definition

## 1.1 Product Name

**FESTA Loop**

## 1.2 One-line Definition

A data-driven festival planning iteration platform that helps local governments validate festival ideas, simulate demand and risk, collaborate across teams, and archive decision history from concept to final plan.

## 1.3 Core Positioning

This is **not**:

* a tourist recommendation service
* a real-time congestion dashboard
* a generic event management system
* a ticketing platform
* a full administrative CMS

This **is**:

* a **festival planning iteration system**
* a **decision-support workspace**
* a **simulation-based planning tool**
* a **shared institutional memory layer** for festivals

## 1.4 Primary User

Primary user is **local government festival planners and related internal teams**.

Example roles:

* festival planner
* tourism policy officer
* culture team member
* local marketing team member
* operations planning manager
* reviewer/approver

## 1.5 Primary Problem

Local festivals are often planned through documents, meetings, fragmented communication, and individual intuition. There is no structured workflow that lets teams:

* register a festival idea
* simulate likely demand and operational risk
* compare scenarios
* gather structured feedback
* revise plans iteratively
* preserve decision rationale for next year

As a result:

* demand is often under- or over-estimated
* operations fail under unexpected popularity or viral spread
* lessons do not accumulate as institutional knowledge
* planning quality depends too heavily on individuals

## 1.6 Product Thesis

Festival planning should be treated as a repeatable iteration loop:

**Idea -> Simulation -> Scenario Comparison -> Team Feedback -> Revision -> Finalization -> Archive**

---

# 2. Product Strategy

## 2.1 MVP Philosophy

Do **not** attempt to build the entire end-state platform.

The MVP must fully complete **one high-quality planning iteration cycle**.

That means the product should let a team:

1. create a festival concept
2. enter planning assumptions
3. run simulation
4. receive demand/risk/scenario outputs
5. share internally
6. leave feedback/comments
7. revise the plan
8. finalize the iteration
9. archive final report and comparison history

If this loop feels real and complete, the MVP is successful.

## 2.2 What Must Feel Production-grade

Even if logic is simplified, these parts must feel like a real service:

* project/workspace structure
* versioned iterations
* dashboard readability
* scenario comparison clarity
* collaboration comments
* archive/report generation

## 2.3 What Can Be Simplified

* advanced ML forecasting
* actual government SSO/auth integration
* real-time traffic ingestion
* external approval workflow integration
* notification system sophistication
* extensive RBAC
* database scale optimization

---

# 3. Product Scope

## 3.1 In Scope for MVP

* workspace creation
* festival project creation
* festival draft input form
* planning assumptions input
* data-assisted simulation engine
* 3 scenario generation (conservative / baseline / aggressive)
* risk scoring
* resource recommendation summary
* alternative/overflow destination recommendations
* iteration history view
* internal comments and feedback
* status management (draft / in review / revised / finalized)
* final archive/report page

## 3.2 Explicitly Out of Scope for MVP

* tourist mobile app
* public ticket sales
* vendor contract management
* budgeting/accounting modules
* government e-approval integration
* real-time crowd sensor system
* full content marketing automation
* full GIS planning suite
* multilingual public portal

---

# 4. Core Product Concept

## 4.1 Main Object Model

The product revolves around these core objects:

### Workspace

An organizational space for a municipality or team.

### Festival Project

A single festival initiative. Example: "2027 Gimcheon Gimbap Festival"

### Iteration

A version of the plan at a specific stage. This is the most important object.
Each iteration has:

* assumptions
* simulation result
* scenario outputs
* comments
* status
* timestamp
* author

### Scenario

Generated planning cases within an iteration.
Examples:

* conservative
* baseline
* aggressive

### Comment

A team member’s structured feedback tied to an iteration or specific section.

### Archive Report

Finalized summary of the chosen plan and reasoning.

## 4.2 Critical Product Principle

**Iteration is the center of the product.**

Do not structure the UX like a dashboard with disconnected tools.
Structure it like a **versioned planning workspace**.

---

# 5. Target User Journey

## 5.1 End-to-end Journey

### Step 1. Create Festival Project

User creates a project with basic information.

### Step 2. Register Initial Plan

User inputs festival concept, duration, location, type, expected audience, and initial assumptions.

### Step 3. Run Simulation

System computes estimated attendance, peak risk, scenario spread, and planning signals.

### Step 4. Review Output

Team sees:

* estimated attendance range
* risk level
* peak concentration expectation
* operational preparation suggestions
* alternative nearby attractions/overflow points

### Step 5. Internal Discussion

Team members comment on weaknesses and propose revisions.

### Step 6. Revise Plan

Planner creates a new iteration reflecting updated assumptions.

### Step 7. Compare Iterations

Team compares Iteration 1 vs Iteration 2 vs Iteration 3.

### Step 8. Finalize

One iteration is selected as final.

### Step 9. Archive

Final decision and rationale are saved for future reuse.

---

# 6. UX Structure

## 6.1 Information Architecture

Top-level sections:

1. Dashboard
2. Festival Projects
3. Project Detail
4. Iteration Detail
5. Compare Iterations
6. Archive
7. Settings (minimal)

## 6.2 Main Screens

### A. Dashboard

Purpose:

* show current projects
* show projects by status
* show recent comments
* show finalized archives

Widgets:

* active projects count
* projects in review
* finalized projects
* recent iteration activity
* recent feedback requests

### B. Festival Projects List

Purpose:

* show all projects in card/list format
* filter by status, region, type, year

Each card shows:

* festival name
* municipality
* festival type
* latest iteration number
* status
* last updated date

### C. New Festival Project Form

Fields:

* project name
* municipality/city
* region
* festival category
* start date / end date
* venue description
* target audience
* festival concept summary
* planning goal

### D. Project Detail Screen

Purpose:

* see project overview
* see iteration timeline
* start new iteration
* review current status

Sections:

* project summary
* latest simulation snapshot
* iteration timeline
* key comments
* finalization status

### E. Iteration Creation / Edit Screen

This is a major screen.

Sections:

1. Basic plan information
2. Audience and concept assumptions
3. Operational assumptions
4. Marketing assumptions
5. External context assumptions
6. Run simulation CTA

### F. Iteration Result Screen

Major result surface.

Must show:

* estimated attendance range
* 3 scenarios
* risk score
* peak concentration level
* recommended preparation intensity
* alternative destination suggestions
* assumption summary
* comments panel

### G. Compare Iterations Screen

Table or side-by-side compare view showing:

* assumption changes
* attendance changes
* risk changes
* resource recommendations
* reviewer feedback summary
* status differences

### H. Archive / Final Report Screen

Purpose:

* present final chosen iteration
* preserve reasoning
* allow export/print later

Sections:

* final summary
* selected scenario
* rationale
* comparison against prior versions
* review trail
* archive metadata

---

# 7. Design Direction

## 7.1 Tone

The interface should feel:

* institutional but modern
* analytical
* calm
* trustworthy
* workflow-oriented
* not playful

Avoid consumer-tourism visual language.
Avoid bright, entertainment-first styles.

## 7.2 Suggested Visual Style

* neutral palette with one strong accent
* card-based layout
* data-first typography hierarchy
* clean tables
* timeline component for iterations
* subtle status badges
* clear scenario chips
* strong spacing and whitespace

## 7.3 UX Priorities

1. clarity of iteration flow
2. visibility of what changed
3. fast reading of simulation results
4. obvious collaboration state
5. confidence in final archive

---

# 8. Functional Requirements

## 8.1 Authentication

For MVP, implement lightweight auth only if necessary.
Possible options:

* mock auth with seeded users
* simple email/password auth

If time is constrained, use seeded demo users and focus on product.

## 8.2 Workspace Management

* create workspace
* view workspace dashboard
* list projects under workspace

## 8.3 Festival Project Management

* create project
* edit project metadata
* delete/archive project
* list and filter projects

## 8.4 Iteration Management

* create new iteration from scratch
* clone previous iteration into new version
* edit iteration assumptions
* assign status
* store createdAt / updatedAt / author

## 8.5 Simulation Engine

Given iteration inputs, generate:

* estimated attendance range
* demand index score
* concentration risk score
* 3 scenarios
* resource preparedness recommendation
* alternative nearby destination suggestions

## 8.6 Collaboration

* add comments to entire iteration
* optionally add comments to sections
* mark comment as resolved/unresolved
* record commenter identity and timestamp

## 8.7 Iteration Comparison

* select multiple iterations
* compare assumptions and outputs
* highlight deltas visually

## 8.8 Finalization

* mark one iteration as final
* record final selection reason
* create archive snapshot

## 8.9 Archive / Reporting

* show final iteration report
* preserve comparison context
* support clean print/export layout later

---

# 9. Data Strategy

## 9.1 Available Tourism APIs to Integrate Conceptually

Use the following classes of public tourism data as the conceptual backbone:

* regional tourism demand/resource demand
* tourism demand intensity
* tourism diversity
* tourism big data / visitor counts
* tourist concentration prediction
* related tourist destinations
* central tourist attractions
* domestic tourism information
* specialty tourism categories (pet, barrier-free, wellness, etc.)

## 9.2 Data Usage Philosophy

The product should not claim precise real-time truth.
It should provide **planning-oriented decision support** using public tourism data as proxies and signals.

In other words:

* not “this exact number of visitors will come”
* but “given current assumptions and regional demand signals, this plan has relatively high/medium/low attendance pressure and risk”

## 9.3 MVP Data Approach

For development practicality:

1. create a normalized mock dataset layer first
2. design adapters for future API integration
3. keep simulation engine independent from API transport layer

This is critical.

---

# 10. Simulation Logic

## 10.1 Simulation Goal

The simulation should help answer:

* is the idea plausible?
* how big could the turnout be?
* what is the operational risk?
* what changes if assumptions shift?

## 10.2 Input Variables

### Project Basics

* municipality
* region
* festival category
* duration
* month/season
* venue type

### Planning Assumptions

* expected audience breadth
* marketing intensity
* local uniqueness score
* repeat popularity / legacy awareness
* viral potential
* accessibility convenience
* nearby tourism linkage

### Operational Assumptions

* venue capacity estimate
* food/service supply readiness
* staffing readiness
* overflow handling availability

## 10.3 Output Variables

* estimated attendance range
* attendance score
* demand pressure level
* peak concentration level
* operational risk level
* under-preparation risk
* over-preparation risk
* recommended readiness tier

## 10.4 MVP Simulation Model

Keep this explainable. No black box.

### Conceptual Formula

```text
expected_attendance_score =
(base_regional_demand * demand_intensity_weight)
+ festival_category_weight
+ seasonal_weight
+ marketing_weight
+ viral_weight
+ tourism_linkage_weight
```

### Capacity Pressure

```text
capacity_pressure = expected_attendance_score / venue_capacity_index
```

### Peak Risk

```text
peak_risk = capacity_pressure * concentration_prediction_weight
```

### Operational Risk

```text
operational_risk = weighted(peak_risk, staffing_readiness_inverse, supply_readiness_inverse)
```

### Scenario Expansion

Generate three scenario bands:

* conservative
* baseline
* aggressive

Example strategy:

* conservative = baseline * 0.7 to 0.85
* baseline = model output
* aggressive = baseline * 1.15 to 1.4

Do not present these as hard truth. Present them as **planning scenarios**.

## 10.5 Explainability Requirement

Each result page must include:

* key assumptions
* why the risk increased/decreased
* what input factors drove the result

This is essential for trust.

---

# 11. Resource Recommendation Logic

## 11.1 Purpose

The product should translate simulation results into practical planning guidance.

## 11.2 Output Style

Not exact procurement instructions.
Instead provide **planning-level readiness guidance**.

Examples:

* staffing readiness: low / medium / high
* food/service stock preparedness: conservative / standard / expanded
* congestion mitigation need: low / medium / high
* overflow destination activation: recommended / strongly recommended

## 11.3 Recommendation Categories

* staffing
* food/service inventory readiness
* queue management readiness
* overflow/dispersion strategy need
* communication preparedness

---

# 12. Alternative Destination / Overflow Strategy

## 12.1 Why This Exists

If a festival becomes overly concentrated, users need nearby linked tourism options to disperse traffic or extend visitor flow.

## 12.2 Input Source Concept

Use tourism relationship graph concepts:

* central tourist attraction data
* related tourist destination data

## 12.3 MVP Output

For each iteration result, show 3–5 related nearby spots with tags like:

* family-friendly
* food-focused
* accessible
* low-intensity alternative
* complementary activity

## 12.4 UX Note

This is not a consumer route planner.
It is a planner aid.
So the UI should say:

* “Suggested overflow/linked destinations”
  not
* “Recommended travel course”

---

# 13. Collaboration Model

## 13.1 Why Collaboration Matters

This product is strong because it is not a solo forecasting widget. It is a **team planning workspace**.

## 13.2 MVP Collaboration Features

* add comment
* reply to comment (optional, if feasible)
* resolve comment
* attach comment to iteration or section

## 13.3 Comment Types

Consider simple tags:

* assumption concern
* operational concern
* marketing concern
* data concern
* approval note

## 13.4 Required Metadata

Each comment should contain:

* author
* role
* content
* createdAt
* status (open / resolved)

---

# 14. Status System

## 14.1 Project Statuses

* draft
* in review
* revision requested
* finalized
* archived

## 14.2 Iteration Statuses

* draft
* simulated
* under review
* revised
* final candidate
* final

---

# 15. Archive Philosophy

## 15.1 Why Archive Is Core

A major product value is preserving institutional memory.
Without archive, the system becomes another temporary planning tool.

## 15.2 Archive Must Preserve

* final selected iteration
* previous iterations
* key assumption changes
* why the final version was chosen
* unresolved risk notes
* reviewer trail

## 15.3 Archive UX

Archive should feel like a durable record:

* clear header
* final decision summary
* version history
* notable changes
* key lessons learned

---

# 16. Technical Architecture Recommendation

## 16.1 Preferred Stack

Because the user intends Claude Code to implement quickly, use a pragmatic modern web stack.

### Frontend

* Next.js (App Router)
* TypeScript
* Tailwind CSS
* shadcn/ui
* React Hook Form
* Zod
* Recharts for charts

### Backend

Option A: Next.js route handlers for MVP
Option B: separate FastAPI backend only if necessary

Recommended for speed: **single-repo Next.js full-stack**.

### Database

* PostgreSQL if available
* otherwise SQLite with Prisma for MVP

Recommended for MVP speed: **Prisma + SQLite or PostgreSQL**.

### ORM

* Prisma

### State / Data Fetching

* TanStack Query or Server Actions + server components

### Auth

* NextAuth/Auth.js only if needed
* otherwise seeded users for demo

## 16.2 Recommended Final Stack for MVP

* Next.js
* TypeScript
* Tailwind
* shadcn/ui
* Prisma
* SQLite/Postgres
* Recharts

This keeps everything in one deployable app.

---

# 17. Suggested Folder Structure

```text
/app
  /(dashboard)
    /dashboard
    /projects
    /projects/[projectId]
    /projects/[projectId]/iterations/[iterationId]
    /archives
  /api
/components
  /layout
  /dashboard
  /projects
  /iterations
  /comments
  /charts
  /archive
/lib
  /db
  /simulation
  /tourism-data
  /utils
  /types
/prisma
  schema.prisma
/data
  mock
```

---

# 18. Database Schema Blueprint

## 18.1 User

Fields:

* id
* name
* email
* role
* createdAt

## 18.2 Workspace

Fields:

* id
* name
* description
* createdAt

## 18.3 Project

Fields:

* id
* workspaceId
* name
* municipality
* region
* category
* venueSummary
* targetAudience
* conceptSummary
* startDate
* endDate
* status
* createdById
* createdAt
* updatedAt

## 18.4 Iteration

Fields:

* id
* projectId
* versionNumber
* title
* summary
* assumptionsJson
* simulationResultJson
* scenarioJson
* status
* createdById
* createdAt
* updatedAt

## 18.5 Comment

Fields:

* id
* iterationId
* authorId
* sectionKey (nullable)
* type
* content
* resolved
* createdAt

## 18.6 Archive

Fields:

* id
* projectId
* finalIterationId
* summary
* decisionReason
* createdAt

---

# 19. Domain Types

## 19.1 Festival Category Examples

Use enums or controlled values:

* food
* culture
* traditional
* music
* outdoor
* wellness
* family
* local-specialty

## 19.2 Roles

* planner
* reviewer
* approver
* admin

## 19.3 Comment Types

* assumption
* operations
* marketing
* data
* approval

---

# 20. API / Server Function Design

## 20.1 Core Endpoints or Actions

* createWorkspace
* listProjects
* createProject
* updateProject
* createIteration
* updateIteration
* runSimulation
* listIterationsByProject
* compareIterations
* addComment
* resolveComment
* finalizeIteration
* createArchive
* getArchiveByProject

## 20.2 Simulation Service Layer

Keep simulation logic in pure functions, separate from UI.

Suggested modules:

* calculateDemandScore()
* calculateCapacityPressure()
* calculatePeakRisk()
* generateScenarios()
* generateResourceRecommendations()
* suggestOverflowDestinations()

---

# 21. Mock Data Strategy

## 21.1 Why Mock Data First

Public API integration can be unstable or time-consuming.
The product must be demonstrable without dependency risk.

## 21.2 Required Mock Data

Create realistic sample projects such as:

* Gimcheon Gimbap Festival
* regional music festival
* local traditional market event

Create regional tourism signal datasets with fields like:

* municipality
* season
* baseDemandIndex
* demandIntensity
* diversityIndex
* concentrationPrediction
* relatedDestinations

## 21.3 Important Rule

The app architecture must allow replacing mock tourism signals with real API data later without changing the UI.

---

# 22. Real API Integration Strategy (Optional but Prepared)

## 22.1 Integration Principle

Build adapter modules per API category.

Example:

* `/lib/tourism-data/fetchRegionalDemand.ts`
* `/lib/tourism-data/fetchDemandIntensity.ts`
* `/lib/tourism-data/fetchConcentrationPrediction.ts`
* `/lib/tourism-data/fetchRelatedDestinations.ts`

## 22.2 Normalized Data Shape

Define internal normalized interfaces so external data is mapped into a stable internal format.

Example internal types:

* RegionalDemandSignal
* ConcentrationSignal
* DestinationLink
* DiversitySignal

---

# 23. Charts and Data Visualization

## 23.1 Required Charts

At minimum:

* attendance scenario bar chart
* risk level radial or bar visualization
* iteration comparison chart
* assumption delta summary (simple)

## 23.2 Chart Rules

* readability first
* simple labels
* no overly complex analytic panels
* use charts only where they improve planning comprehension

---

# 24. Required Seed Demo Narrative

## 24.1 Demo Story

The MVP demo should tell a strong story.
Use one flagship example:

### Example Narrative

A municipality is planning a food-focused regional festival. Initial assumptions underestimate demand. The system generates a baseline scenario and flags high concentration risk under aggressive demand assumptions. Reviewers comment that recent social-media buzz and adjacent tourism linkage may amplify turnout. The planner revises assumptions, creates Iteration 2, and the team compares both versions before finalizing a more resilient plan.

This narrative should be visible in demo data.

---

# 25. Core UX Copy Suggestions

## 25.1 Key Language Principles

Use precise planning language.
Avoid tourist-facing or entertainment-heavy copy.

Preferred labels:

* Planning Assumptions
* Simulation Result
* Scenario Comparison
* Review Notes
* Final Decision
* Archive Record
* Overflow Strategy
* Planning Risk

Avoid labels like:

* Fun Spots
* Travel Picks
* Hot Places

---

# 26. Non-functional Requirements

## 26.1 Performance

The app should feel fast on normal desktop.
Simulation should return quickly even if mocked.

## 26.2 Reliability

Forms must not lose input casually.

## 26.3 Usability

A planner should understand the workflow without a manual.

## 26.4 Explainability

Simulation outputs must be interpretable.

## 26.5 Maintainability

Keep business logic modular and typed.

---

# 27. Development Priorities for Claude Code

## Phase 1 — Foundation

* initialize project
* set up stack
* set up design system primitives
* set up Prisma schema
* seed demo data
* build app shell and navigation

## Phase 2 — Core Domain

* workspace and project models
* project list/detail pages
* iteration model and timeline
* iteration creation form

## Phase 3 — Simulation Engine

* implement normalized signal inputs
* create explainable score logic
* generate scenarios
* generate risk outputs
* generate recommendation summaries

## Phase 4 — Collaboration

* comment model and UI
* comment resolution flow
* status system

## Phase 5 — Comparison and Archive

* compare iterations page
* finalize flow
* archive page

## Phase 6 — Polish

* UX cleanup
* chart polish
* seeded demo walkthrough quality
* empty states
* loading states
* validation messages

---

# 28. Acceptance Criteria

The MVP is successful only if all of the following are true:

1. A user can create a festival project.
2. A user can create an iteration with assumptions.
3. A user can run simulation and see scenario outputs.
4. A user can compare at least two iterations.
5. A user can leave comments and mark them resolved.
6. A user can finalize one iteration.
7. A user can view an archive/report of the final plan.
8. The product clearly communicates that it is a planning iteration platform, not a tourist app.
9. The seeded demo tells a believable planning story from draft to final.

---

# 29. Suggested Demo Data Fields for Iteration Assumptions

Use form fields such as:

* festival title
* category
* duration days
* target audience size assumption
* local awareness level
* marketing intensity
* viral potential
* accessibility convenience
* nearby tourism linkage strength
* expected venue capacity index
* staffing readiness
* food/service readiness
* overflow handling readiness
* planner notes

These can be represented via numeric sliders, enums, or controlled inputs.

---

# 30. Example Simulation Output Shape

```json
{
  "attendanceEstimate": {
    "min": 8000,
    "baseline": 12000,
    "max": 18000
  },
  "scores": {
    "demand": 78,
    "capacityPressure": 82,
    "peakRisk": 76,
    "operationalRisk": 71
  },
  "riskLevel": "high",
  "recommendations": {
    "staffing": "high",
    "supplyReadiness": "expanded",
    "overflowStrategy": "strongly_recommended",
    "communications": "enhanced"
  },
  "scenarioSummary": [
    {
      "name": "conservative",
      "estimatedVisitors": 9000,
      "risk": "medium"
    },
    {
      "name": "baseline",
      "estimatedVisitors": 12000,
      "risk": "high"
    },
    {
      "name": "aggressive",
      "estimatedVisitors": 17000,
      "risk": "very_high"
    }
  ],
  "drivers": [
    "high seasonal demand",
    "strong food-category appeal",
    "high tourism linkage",
    "limited venue capacity"
  ]
}
```

---

# 31. Product Story for Judges / Demo Context

The product should be demonstrable in a way that communicates this message:

**FESTA Loop does not merely predict attendance. It turns festival planning into a repeatable institutional process.**

Key messages:

* planning becomes structured
* assumptions become visible
* revisions become trackable
* feedback becomes collaborative
* lessons become archival assets

---

# 32. Build Notes for Claude Code

## 32.1 Implementation Style

* keep types strict
* keep components modular
* prioritize product coherence over feature count
* use realistic seed data
* use sensible validation
* ensure all important states have UI
* make tables and charts clean and readable

## 32.2 Avoid

* overengineering microservices
* overcomplicated auth
* overfitting pseudo-ML
* tourist-facing styling
* large unused abstractions
* fake complexity without UX value

## 32.3 Strong Recommendation

Ship a believable end-to-end prototype rather than a half-built enterprise system.

---

# 33. Final Summary for Claude Code

Build **FESTA Loop** as a polished web application for local-government festival planning.

The center of the system is the **iteration loop**:

* create project
* define assumptions
* simulate
* compare scenarios
* collect feedback
* revise
* finalize
* archive

The product should feel like a real planning workspace, not a concept demo.

Prioritize:

* iteration-based workflow
* simulation explainability
* collaboration and comments
* version comparison
* archive/report quality

If tradeoffs are needed, prefer depth in one complete planning cycle over breadth of disconnected features.

---

# 34. Immediate Implementation Checklist

1. Initialize Next.js + TypeScript + Tailwind + shadcn/ui + Prisma.
2. Create database schema for users, workspaces, projects, iterations, comments, archives.
3. Seed demo users and festival projects.
4. Build dashboard shell and routes.
5. Implement project list and detail pages.
6. Implement iteration creation/edit flow.
7. Implement simulation engine with explainable scoring.
8. Implement result dashboard with 3 scenarios.
9. Implement comments and review workflow.
10. Implement compare iterations screen.
11. Implement finalize/archive flow.
12. Polish demo narrative and UI consistency.

This is the required baseline.
