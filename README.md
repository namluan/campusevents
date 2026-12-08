# CampusEvents

Réservation de places pour les événements d'un campus, en microservices sur Kubernetes avec Istio.

| Service | Rôle | Communication |
|---|---|---|
| `events-service` | Événements et places | REST 3001, serveur gRPC 50051 |
| `bookings-service` | Réservations | REST 3002, client gRPC, publie dans RabbitMQ |
| `notification-service` | Notifications | REST 3003, consomme RabbitMQ |
| `rabbitmq` | File de messages | AMQP 5672, administration 15672 |

## API

| Méthode | Route |
|---|---|
| GET | `/api/events` |
| GET | `/api/events/:id` |
| POST | `/api/events` |
| GET | `/api/bookings?email=` |
| POST | `/api/bookings` |
| DELETE | `/api/bookings/:id` |
| GET | `/api/notifications?email=` |

gRPC (`proto/events.proto`) : `GetEvent`, et `ChangeSeats` en flux bidirectionnel.

Événements RabbitMQ : `bookings-service` publie `booking.created` et `booking.cancelled` sur l'échange `bookings` ; `notification-service` les lit dans la file `notifications`.

## Lancer

Prérequis : minikube et Istio (`istioctl install --set profile=demo -y`).

```powershell
minikube start --cpus=2 --memory=5000
kubectl apply -f k8s/00-namespace.yaml
kubectl -n campusevents create secret generic rabbitmq --from-literal=user=campusevents --from-literal=password=<mot-de-passe>
kubectl apply -f k8s/
kubectl -n istio-system port-forward deployment/istio-ingressgateway 31380:8080
```

Puis <http://localhost:31380/api/events>. Administration RabbitMQ : `kubectl -n campusevents port-forward svc/rabbitmq 15672:15672`, puis <http://localhost:15672>.

## Images

```powershell
docker build -f services/events-service/Dockerfile -t namluuu/events-service:2.1 .
docker build -f services/bookings-service/Dockerfile -t namluuu/bookings-service:2.1 .
docker build -f services/notification-service/Dockerfile -t namluuu/notification-service:2.0 .
```

Images publiées sur [Docker Hub](https://hub.docker.com/u/namluuu).

## Tests

```powershell
npm --prefix services/events-service ci
npm --prefix services/events-service test
npm --prefix services/bookings-service ci
npm --prefix services/bookings-service test
npm --prefix services/notification-service ci
npm --prefix services/notification-service test
```
