# CampusEvents

Réservation de places pour les événements d'un campus, en microservices sur Kubernetes.

## events-service

API REST des événements (Node.js, Express), port 3001.

| Méthode | Route |
|---|---|
| GET | `/api/events` |
| GET | `/api/events/:id` |
| POST | `/api/events` |
| GET | `/health` |

## Lancer

```powershell
minikube start
kubectl apply -f k8s/namespace.yaml -f k8s/events-service.yaml
minikube service events-service -n campusevents --url
```

Image : [namluuu/events-service](https://hub.docker.com/r/namluuu/events-service)

## Tests

```powershell
cd services/events-service
npm ci
npm test
```
