# CampusEvents

Réservation de places pour les événements d'un campus, en microservices sur Kubernetes avec Istio.

## events-service

API REST des événements (Node.js, Express), port 3001.

| Méthode | Route |
|---|---|
| GET | `/api/events` |
| GET | `/api/events/:id` |
| POST | `/api/events` |
| GET | `/health` |

Image : [namluuu/events-service](https://hub.docker.com/r/namluuu/events-service)

## Lancer

Prérequis : minikube et Istio (`istioctl install --set profile=demo -y`).

```powershell
minikube start --cpus=2 --memory=5000
kubectl apply -f k8s/
kubectl -n istio-system port-forward deployment/istio-ingressgateway 31380:8080
```

Puis <http://localhost:31380/api/events>.

## Tests

```powershell
cd services/events-service
npm ci
npm test
```
