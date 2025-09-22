# IMPORT_FIRST.md

**⚠️ CRITICAL: Read this document COMPLETELY before proceeding with setup!**

This is your complete setup guide for the MonoPoS multi-tenant system. Follow these steps exactly in order for successful deployment.

## 🏗️ Architecture Overview

- **Backend**: NestJS API (apps/api) on port 8000
- **Frontend**: Next.js 14 (apps/web) on port 3000  
- **Database**: PostgreSQL with schema-per-tenant isolation
- **Multi-tenancy**: Path-based routing `/t/:slug/...`
- **Authentication**: Custom JWT with bcrypt + refresh tokens

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database provisioned and accessible
- Environment variables properly configured

## 🚀 Setup Instructions

### 1. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual values:
