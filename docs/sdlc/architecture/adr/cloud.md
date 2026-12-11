<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Azure
- GCP

## Decision Outcome

Chosen option: AWS, because Mature US/Canada regions pin documents (S3), embeddings and audit logs (RDS PostgreSQL) and the application in one governed North American environment with the account controls, encryption, logging and network isolation a NERC-CIP audit expects (NFR-007).

## Consequences

The LLM/embeddings run on Azure OpenAI rather than an AWS-native model, so cross-cloud calls are made to a US Azure region under a no-training/no-retention agreement — an accepted integration (NFR-008).
<!-- sdlc:auto:end adr -->