# Role-Based Access Control (RBAC.md)

## Overview

MonoPoS implements a dual-scope RBAC system that operates at both global (main application) and tenant-specific levels. This design allows for granular permissions management across the multi-tenant architecture.

## RBAC Architecture

### Two-Tier Permission System

1. **Global Scope:** Controls access to main application features
2. **Tenant Scope:** Controls access within specific tenant contexts

