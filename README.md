# Two-Tier Application with Helm

A two-tier application — front end, back end, and database — deployed to Kubernetes with separate Helm charts per tier, delivered through a Jenkins pipeline with Trivy scanning and Prometheus alerting.

## Layout

- `frontend/`, `backend/` — application source and Dockerfiles
- `helm-frontend/`, `helm-backend/`, `helm-database/` — Helm charts per tier, so each can be versioned and rolled back independently
- `k8s-setup/` — cluster bootstrap manifests
- `Jenkinsfile` — build, scan, and deploy pipeline
- `alert-rules.yaml`, `alertmanager-config.yaml` — Prometheus alerting rules and routing

## Deployment

```bash
helm upgrade --install database ./helm-database
helm upgrade --install backend ./helm-backend
helm upgrade --install frontend ./helm-frontend
kubectl get pods,svc


## Architecture diagram

```mermaid
flowchart TB
    U[User] --> FE[Frontend chart]
    FE --> BE[Backend chart]
    BE --> DB[(Database chart)]
    J[Jenkins] --> T[Trivy scan]
    T --> FE
    T --> BE
    FE --> P[Prometheus alerts]
    P --> AM[Alertmanager]
```
```

Environment-specific values belong in per-environment values files passed with `-f`, not edited into the charts.

## Pipeline and observability

Jenkins builds the images and runs Trivy scans before deployment; findings above the configured severity fail the build. Prometheus alert rules cover availability and error conditions, routed through Alertmanager.
