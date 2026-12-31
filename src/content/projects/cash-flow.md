---
title: "Cash Flow Planning App and MCP Server"
description: "A cash flow planning app for companies, with an MCP server that lets Claude work in it under the signed-in user's own permissions."
role: "Co-founder and Tech Lead, team of 2"
period: "Jul 2025 - Aug 2026, now paused"
highlights:
  - "Built the MCP server: 19 tools for plans, transactions, what-if scenarios, currency effects and exports"
  - "Passed each user's own role through OAuth sign-in, so Claude can do only what that person can do in the app"
  - "Built the Python backend for bank statement PDFs, AI scenarios and sign-in, with CI/CD to Cloud Run"
  - "Added shared workspaces, role-based access and row-level security to the app"
  - "Added multi-currency reporting with exchange rates and currency effects"
tech:
  - "Python"
  - "MCP"
  - "OAuth 2.1"
  - "FastAPI"
  - "PostgreSQL"
  - "Supabase"
  - "React"
  - "TypeScript"
  - "Cloud Run"
featured: true
order: 2
---

## Overview

The app was made for companies to plan their cash, compare the plan with real bank transactions and test decisions before making them. There were two of us. I was co-founder and tech lead, and the other person made much of the planning and runway interface. An AI app builder generated part of the early frontend. The project is paused, so this page is about what I built.

## Technical Highlights

### MCP Server
A separate Python service gives Claude 19 tools for reading and updating plans, transactions, what-if scenarios and currency effects. Each tool states the permission it needs, and changes are written to an audit log.

### Sign-in without extra access
Claude signs in through OAuth with PKCE and gets a short-lived signed token. The server exchanges it for the user's own database session, so database rules and roles apply to the AI just as they do in the web app.

### Workspaces and Permissions
I added shared workspaces with roles and row-level security in Postgres, then reworked the rules when they slowed queries down.

### Bank Statements and AI Scenarios
The FastAPI backend reads transactions from bank statement PDFs and turns a plain-language description into a what-if scenario.

### Multi-currency Reporting
Plans and transactions can be reported in one currency, with synced exchange rates and a view of how rate changes affected the result.
