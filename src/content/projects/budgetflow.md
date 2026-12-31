---
title: "BudgetFlow - Shared Family Budget"
description: "A shared household budget with a Rust API, a React app and live updates between family members, where every access rule is enforced on the server."
role: "Solo Developer"
period: "2026"
highlights:
  - "Replaced Supabase with my own Rust API, which enforces every access rule on the server"
  - "Cut the first load from 356 KB to 209 KB by moving from Next.js to Vite"
  - "Built Google sign-in and one-hour invite links, storing only a hash of each link"
  - "Tested the API against a real Postgres and the whole app in a phone-sized browser"
  - "Shipped the API as a 14 MB container image on Cloud Run"
tech:
  - "Rust"
  - "Axum"
  - "SQLx"
  - "PostgreSQL"
  - "React"
  - "TypeScript"
  - "Cloud Run"
  - "Vercel"
featured: true
order: 5
---

## Overview

BudgetFlow lets a household plan its month, tick off what is paid and compare the plan with what was really spent. I first built it to learn Rust. The current version is a rewrite, built with Claude Code.

## Technical Highlights

### Moving off Supabase
The first version of this app kept its access rules in Supabase. I replaced it with a Rust API over Postgres, so the rules live in one place and can be tested directly.

### Two people, one budget
Every change to a household takes a lock on it, so two people starting a new month at the same moment fill it only once. Edits show at once and roll back with a message if the save fails.

### Live updates on a free database
An open app asks for changes every 2 seconds and stops after 5 minutes without use, so a forgotten tab does not keep the database awake.

### Private by default
People see only their own household. What someone records on their own categories stays with them, and everyone else sees the total. A security review found one case where a corrected amount could reach the next payer, and I fixed it.
