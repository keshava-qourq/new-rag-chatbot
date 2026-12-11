# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | Static React 19 build (S3 + CloudFront or equivalent static host) | Browser-delivered static assets | CDN-cached static delivery | dev |
| API Service | FastAPI 0.115 (RAG API) | Python 3.12 / Uvicorn container on AWS (ECS/Fargate) in a North American region | Horizontal, 1-3 tasks for dev | dev |
| Indexing Worker | RQ worker (shared Python codebase) | Python 3.12 container on AWS in a North American region | Horizontal by queue depth, 1 task for dev | dev |
| PostgreSQL | PostgreSQL 16 with pgvector | Amazon RDS for PostgreSQL 16 in a North American region, encrypted at rest | Single instance for dev | dev |
| Redis | Redis 7 queue | redis:7-alpine container (or ElastiCache) in a North American region | Single node for dev | dev |
| S3 Bucket | Amazon S3 document store | S3 bucket in a US/Canada region, encrypted at rest, private | Managed | dev |
| Azure OpenAI | Azure OpenAI (LLM + embeddings deployments) | Azure OpenAI US region with no-training/no-retention agreement | Managed SaaS | dev |
| Entra ID | Microsoft Entra ID (OIDC) | Managed SaaS identity provider | Managed | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
_Not deployed yet._
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_SPA_Host["SPA Host<br/>Static React 19 build (S3 + CloudFront or equivalent static host)"]
  n_API_Service["API Service<br/>FastAPI 0.115 (RAG API)"]
  n_Indexing_Worker["Indexing Worker<br/>RQ worker (shared Python codebase)"]
  n_PostgreSQL["PostgreSQL<br/>PostgreSQL 16 with pgvector"]
  n_Redis["Redis<br/>Redis 7 queue"]
  n_S3_Bucket["S3 Bucket<br/>Amazon S3 document store"]
  n_Azure_OpenAI["Azure OpenAI<br/>Azure OpenAI (LLM + embeddings deployments)"]
  n_Entra_ID["Entra ID<br/>Microsoft Entra ID (OIDC)"]
  n_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS/PostgreSQL"| n_PostgreSQL
  n_API_Service -->|"TCP/Redis"| n_Redis
  n_API_Service -->|"HTTPS"| n_S3_Bucket
  n_API_Service -->|"HTTPS"| n_Azure_OpenAI
  n_API_Service -->|"HTTPS/OIDC"| n_Entra_ID
  n_Indexing_Worker -->|"TCP/Redis"| n_Redis
  n_Indexing_Worker -->|"TLS/PostgreSQL"| n_PostgreSQL
  n_Indexing_Worker -->|"HTTPS"| n_S3_Bucket
  n_Indexing_Worker -->|"HTTPS"| n_Azure_OpenAI
```
<!-- sdlc:auto:end topology -->
