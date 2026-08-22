# AdvancedMonitor

A web-based Network Operations Center (NOC) and inventory dashboard that simulates subscriber hardware health, automatically creates support tickets on outages, and tracks field technician work orders.

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)

---

## Why it exists

In telecom operations, the gap between detecting a device outage and dispatching someone to fix it is usually fragmented across separate monitoring tools, ticketing software, and warehouse spreadsheets.

I built this project to simulate that complete operational cycle in a single, self-contained application. It tracks customer accounts and installed CPEs (routers, ONTs, decoders), runs automated background diagnostic checks, auto-generates support tickets when devices go offline, and handles hardware reassignment when a field technician completes a replacement work order.

---

## Quick start

### Prerequisites
- Java JDK 21
- Node.js 18+ and npm
- PostgreSQL 14+

### 1. Database setup
Create a database in PostgreSQL:

```sql
CREATE DATABASE advanced_monitor;
```

Update your database credentials in `src/main/resources/application.yml` if your local postgres setup differs from the default `postgres/postgres` user:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/advanced_monitor
    username: postgres
    password: your_password
```

### 2. Run the backend

From the root directory:

```bash
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. You can inspect the endpoints and test requests via Swagger UI at `http://localhost:8080/swagger-ui/index.html`.

### 3. Run the frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## How it works & key decisions

### Simulated network checks
A background task (`@Scheduled(fixedRate = 30000)`) runs every 30 seconds to evaluate every registered device. Because running real ICMP pings against arbitrary IP addresses requires raw socket privileges and a physical lab network, the service probabilistically simulates network health (latency, packet drop, and timeout).

Health states transition between:
- **ACTIVO**: Latency under 150ms, 0% packet loss.
- **FALLANDO**: High latency (200–350ms) or minor packet drops.
- **OFFLINE**: Complete timeout / 100% loss.

### Automatic ticket lifecycle
When a monitored device drops to `OFFLINE`:
1. The service verifies if the device is assigned to a customer (devices in warehouse stock do not trigger tickets).
2. It checks for existing open tickets on that device to avoid duplicate spam.
3. If none exist, it creates a ticket with `CRITICA` priority for ONTs/Routers and `ALTA` for secondary equipment.
4. If the device recovers in a later monitoring cycle, the ticket automatically marks itself as `RESUELTO` with a timestamped diagnostic note.

```
[Device drops Offline] -> [Check open tickets] -> [Create Support Ticket]
                                                         |
                                                [Tech Work Order (OT)]
                                                         |
[Old device -> REPARACION] <---- [OT Completed] ----> [New device -> ACTIVO]
```

### Hardware swaps and inventory transitions
When a technician is dispatched to replace faulty hardware, an `OrdenTrabajo` pulls an available replacement from `BODEGA` (warehouse stock) and flags it as `ASIGNADO_TECNICO`. Once the order is completed:
- The old faulty device is detached from the customer and moved to `REPARACION`.
- The replacement unit is bound to the customer and marked `ACTIVO`.
- The linked support ticket is closed.

### Pragmatic entity mapping
Bidirectional relationships between customers, services, devices, and tickets are handled directly with Jackson annotations (`@JsonIgnoreProperties`) to prevent circular serialization. For an internal operational dashboard of this scale, this keeps the codebase straightforward without maintaining dozen of repetitive mapping classes.

---

## API examples

### Manual ping check on a device
Trigger an on-demand diagnostic test on a specific piece of equipment:

```bash
curl -X POST http://localhost:8080/api/equipos/1/ping
```

Response:
```json
{
  "id": 1,
  "tipo": "ONT",
  "modelo": "Huawei HG8245Q2",
  "serial": "HWTC12345678",
  "macAddress": "00:1A:2B:3C:4D:5E",
  "estado": "ACTIVO",
  "ultimoChequeo": "2026-08-22T19:30:00"
}
```

### Fetching NOC dashboard summary
Retrieve aggregated health statistics, total subscribers, offline counts, and recent alert logs:

```bash
curl http://localhost:8080/api/dashboard
```

---

## Notes & limitations

- **Simulated vs Real Hardware**: The monitoring scheduler is built on randomized probability models. To use this in a real network environment, replace `SimuladorService` with an SNMP poller or ping runner querying real IP addresses.
- **Authentication**: There is currently no authentication or role-based access control (RBAC). Any user accessing the dashboard can manage inventory, dispatch work orders, and close tickets.
- **Polling vs WebSockets**: The dashboard uses periodic REST polling to update metric cards and logs. High-frequency NOC environments would benefit from migrating this to WebSockets or Server-Sent Events (SSE).

---

## License

This project is open source and available under the [MIT License](LICENSE).
