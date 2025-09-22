# Multi-Tenancy Architecture (TENANCY.md)

## Overview

MonoPoS implements a **schema-per-tenant** multi-tenancy model with **path-based routing**. This architecture provides strong data isolation while maintaining operational simplicity on a single domain.

## Tenancy Model: Schema-Per-Tenant

### Core Principles
- **One database, multiple schemas:** Each tenant gets its own PostgreSQL schema
- **Strong isolation:** Complete data separation between tenants
- **Shared infrastructure:** Common application code and global tables
- **Path-based routing:** All tenant access via `/t/:slug/` URL pattern

### Schema Structure
