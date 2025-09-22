# Authentication & Authorization (AUTH.md)

## Overview

MonoPoS implements a custom JWT-based authentication system with refresh tokens and multi-tenant support. The system supports both global authentication (main app) and tenant-specific authentication contexts.

## Authentication Flow

### 1. Registration Flow (Tenant Creation)

