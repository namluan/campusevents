# CampusEvents

Réservation de places pour les événements d'un campus, en microservices sur Kubernetes avec Istio.

| Service | Rôle | Ports |
|---|---|---|
| `events-service` | Événements et places | REST 3001, gRPC 50051 |
| `bookings-service` | Réservations, appelle `events-service` en gRPC | REST 3002 |

## API

| Méthode | Route |
|---|---|
| GET | `/api/events` |
| GET | `/api/events/:id` |
| POST | `/api/events` |
| GET | `/api/bookings?email=` |
| POST | `/api/bookings` |
| DELETE | `/api/bookings/:id` |

Le contrat gRPC est dans `proto/events.proto` : `GetEvent`, et `ChangeSeats` en flux bidirectionnel (une opération par place réservée ou rendue).

## Lancer

Prérequis : minikube et Istio (`istioctl install --set profile=demo -y`).

```powershell
minikube start --cpus=2 --memory=5000
kubectl apply -f k8s/
kubectl -n istio-system port-forward deployment/istio-ingressgateway 31380:8080
```

Puis <http://localhost:31380/api/events>.

## Images

```powershell
docker build -f services/events-service/Dockerfile -t namluuu/events-service:2.1 .
docker build -f services/bookings-service/Dockerfile -t namluuu/bookings-service:2.0 .
```

[namluuu/events-service](https://hub.docker.com/r/namluuu/events-service), [namluuu/bookings-service](https://hub.docker.com/r/namluuu/bookings-service)

## Tests

```powershell
npm --prefix services/events-service ci
npm --prefix services/events-service test
npm --prefix services/bookings-service ci
npm --prefix services/bookings-service test
```
