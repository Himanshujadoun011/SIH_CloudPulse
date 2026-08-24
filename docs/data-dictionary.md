# CrowdPulse Synthetic Data Dictionary

**Document Version**: 1.0.0  
**Generated Date**: August 23, 2026  
**Scope**: CrowdPulse Synthetic Demo Datasets  

---

## 1. Overview & Privacy Declaration

The datasets described in this document are **100% synthetically generated** for demonstration, testing, and analytics purposes in CrowdPulse. 

> [!IMPORTANT]
> **Privacy & Anonymity Guarantees**:
> - **Zero Real Data**: No personal data, real-world telemetry, cellular logs, or identifiable signals are used or inferred.
> - **Zero Identifiers**: No phone numbers, IP addresses, IMEI, MAC addresses, advertising IDs, browser fingerprints, or GPS breadcrumb traces are generated or stored.
> - **Aggregated Buckets**: All time-series telemetry is aggregated into 15-minute time windows per physical location.

---

## 2. Location Definitions & Capacities

| `place_id` | Location Name | Maximum Capacity | Characteristics & Baseline Patterns |
|---|---|---:|---|
| `somnath-temple` | Shree Somnath Temple | 8,000 | Heritage pilgrimage landmark operating on seasonal schedules (Asia/Kolkata IST): Summer darshan 06:00–22:00, Winter darshan 06:00–21:30, with Morning Aarti (07:00–08:00), Noon Aarti (11:30–12:30), Evening Aarti (19:00–20:00), and Jay Somnath sound-and-light show. Highly sensitive to festival surges and coastal rainfall. |
| `railway-station` | Railway Station | 4,000 | Regional transit hub exhibiting steady throughput with sharp arrival/departure batch intervals throughout morning, mid-afternoon, and late evening. |
| `parking-zone` | Parking Zone | 1,500 | Vehicle staging hub serving temple and transit visitors. Peaks lead temple attendance; severe rain increases holding duration and delays departure. |
| `mathura-janmabhoomi` | Shri Krishna Janmasthan Temple, Mathura | 10,000 | Heritage pilgrimage complex operating on summer temple schedule (Asia/Kolkata IST): Morning session 05:00–12:00 (peak 07:00–10:30), midday closure 12:00–16:00 (2%–8% non-zero residual), evening session 16:00–21:30 (peak 18:30–20:30), night closure 21:30–05:00. Highly sensitive to Janmashtami festival surges. |

---

## 3. Dataset Schemas & File Specifications

### 3.1 `data/device-events.csv`
- **Description**: Aggregate crowd counts, inflow/outflow velocity, and environmental conditions at 15-minute intervals.
- **Granularity**: 1 row per `place_id` per 15-minute interval across 7 days (672 intervals $\times$ 4 locations = **2,688 rows** + 1 header row).

| Column Name | Data Type | Units / Format | Allowed Range / Values | Description |
|---|---|---|---|---|
| `timestamp` | String | ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`) | 2026-08-17T00:00:00Z to 2026-08-23T23:45:00Z | Starting timestamp of the 15-minute aggregation window. |
| `place_id` | String | Identifier | `somnath-temple`, `railway-station`, `parking-zone`, `mathura-janmabhoomi` | Unique identifier of the monitored location. |
| `crowd_count` | Integer | Estimated Persons | $\ge 0$ (e.g. 0 to 8,000+) | Estimated instantaneous crowd present within the venue boundary. |
| `inbound_count` | Integer | Persons / 15 min | $\ge 0$ | Number of individuals entering the venue boundary during the interval. |
| `outbound_count` | Integer | Persons / 15 min | $\ge 0$ | Number of individuals exiting the venue boundary during the interval. |
| `crowd_density_score` | Float | Ratio (`0.00` to `1.00+`) | $\ge 0.00$ | Normalized occupancy score computed as $\frac{\text{crowd\_count}}{\text{capacity}}$. |
| `weather_condition` | String | Enum string | `clear`, `cloudy`, `rain`, `humid` | Ambient meteorological condition during the interval. |
| `event_multiplier` | Float | Factor | $\ge 0.00$ (e.g. `1.00`, `2.85`) | Combined crowd multiplier from scheduled events or weather impacts. |

**Sample Row**:
```csv
2026-08-21T09:30:00.000Z,somnath-temple,7520,680,420,0.94,clear,2.85
```

---

### 3.2 `data/search-signals.csv`
- **Description**: Normalized online search interest indicators per place and time bucket.
- **Granularity**: 1 row per `place_id` per 15-minute interval across 7 days (672 intervals $\times$ 4 locations = **2,688 rows** + 1 header row).

| Column Name | Data Type | Units / Format | Allowed Range / Values | Description |
|---|---|---|---|---|
| `timestamp` | String | ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`) | 2026-08-17T00:00:00Z to 2026-08-23T23:45:00Z | Timestamp of the 15-minute observation bucket. |
| `place_id` | String | Identifier | `somnath-temple`, `railway-station`, `parking-zone`, `mathura-janmabhoomi` | Monitored location. |
| `search_interest_score` | Integer | Index (`0` to `100`) | $0 \le \text{score} \le 100$ | Normalized search demand score (analogous to Google Trends scale). |
| `search_query_category` | String | Enum string | `general`, `travel`, `darshan`, `transport`, `event` | Dominant query cluster category associated with the search volume. |

**Sample Row**:
```csv
2026-08-20T22:15:00.000Z,somnath-temple,78,event
```

---

### 3.3 `data/events.csv`
- **Description**: Catalog of scheduled, cyclical, or environmental events affecting baseline crowd behavior.
- **Granularity**: 1 row per event.

| Column Name | Data Type | Units / Format | Allowed Range / Values | Description |
|---|---|---|---|---|
| `event_id` | String | Slug / ID | Unique string (`evt-*`) | Unique event identifier. |
| `place_id` | String | Identifier | Valid `place_id` | Target venue or facility affected. |
| `event_name` | String | Text | Descriptive string | Human-readable name of the event. |
| `event_type` | String | Enum string | `festival`, `weekend`, `weather` | Classification category of the event. |
| `start_time` | String | ISO 8601 UTC | Valid ISO timestamp | Scheduled start of the event impact window. |
| `end_time` | String | ISO 8601 UTC | Valid ISO timestamp | Scheduled conclusion of the event impact window. |
| `expected_multiplier` | Float | Factor | $\ge 0.00$ (e.g. `0.60` to `2.95`) | Expected impact factor on typical baseline crowd attendance. |

**Sample Row**:
```csv
evt-festival-somnath-001,somnath-temple,Somnath Mahotsav & Maha Aarti,festival,2026-08-21T08:00:00Z,2026-08-21T14:00:00Z,2.85
```

---

### 3.4 `data/historical-footfall.csv`
- **Description**: Expected historical baseline crowd volume benchmarked by day type and holiday status.
- **Granularity**: 1 row per `place_id` per 15-minute interval across 7 days (672 intervals $\times$ 4 locations = **2,688 rows** + 1 header row).

| Column Name | Data Type | Units / Format | Allowed Range / Values | Description |
|---|---|---|---|---|
| `timestamp` | String | ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`) | 2026-08-17T00:00:00Z to 2026-08-23T23:45:00Z | Timestamp of the 15-minute observation window. |
| `place_id` | String | Identifier | Valid `place_id` | Location identifier. |
| `expected_crowd_count` | Integer | Estimated Persons | $\ge 0$ | Typical expected baseline footfall for that day type and time of day. |
| `day_type` | String | Enum string | `weekday`, `weekend` | Calendar classification. |
| `is_holiday` | Boolean | Boolean string | `true`, `false` | Indicates whether the day is a recognized festival/public holiday. |
| `event_multiplier` | Float | Factor | $\ge 0.00$ | Baseline day-type multiplier applied to the standard diurnal curve. |

**Sample Row**:
```csv
2026-08-21T10:00:00.000Z,somnath-temple,5600,weekday,true,2.50
```

---

## 4. Simulation Dynamics & Lead-Time Rules

The simulator models real-world crowd movement mechanics through three interlinked predictive signals:

```mermaid
timeline
    title Somnath Festival Crowd & Signal Dynamics (Day 4 20:00 UTC to Day 5 14:00 UTC)
    Day 4 20:00 UTC : Search Interest Surge (+12h Lead) : Online search volume jumps from ~25 to 80-95 (Category: 'event')
    Day 5 06:00 UTC : Inbound Flow Surge (+2h Lead) : Inbound rate surges to 550-1300 people/15min into temple & transit routes
    Day 5 08:00 UTC : Festival Crowd Surge Peak : Peak crowd reaches ~7,750 (97% of 8,000 capacity)
    Day 5 14:00 UTC : Festival Concludes : Outflow velocity peaks (700+ people/15min) as crowd disperses
```

1. **Search Interest Lead-Time (12 Hours Prior)**:
   - Beginning at Day 4, 20:00 UTC (12 hours prior to the festival surge at Day 5, 08:00 UTC), search scores for `somnath-temple` ramp up to 85–95 with `search_query_category` shifting to `event` and `darshan`.
2. **Inbound Movement Lead-Time (2 Hours Prior)**:
   - Beginning at Day 5, 06:00 UTC (2 hours prior to the 08:00 UTC festival peak), inbound counts surge from a baseline of ~150 to >1,000 people per 15-minute window, preceding the on-site physical density spike.
3. **Weather & Rain Modulation**:
   - On Day 6 (14:00–18:00 UTC), a coastal rain event reduces outdoor temple footfall by ~55% while increasing parking zone duration and density (multiplier: 1.45) as visitors seek vehicle shelter.

---

## 5. Mathura Summer Operating Hours & Timezone Rules

The synthetic crowd simulator explicitly translates timestamps to **Asia/Kolkata (IST, UTC+5:30)** when modeling **Shri Krishna Janmasthan Temple, Mathura** (`mathura-janmabhoomi`):

| Session | Local Time (Asia/Kolkata IST) | UTC Equivalent Window | Crowd Profile & Characteristics |
|---|---|---|---|
| **Pre-Dawn / Night** | 21:30 – 05:00 | 16:00 – 23:30 UTC | Minimum baseline residual (~1.5%–4.0% capacity, 150–400 people) for security, overnight queue holding, and premises maintenance. |
| **Morning Session** | 05:00 – 12:00 | 23:30 – 06:30 UTC | Doors open at 05:00 IST with pre-peak inbound rush (05:00–07:00 IST). Prominent morning *darshan* & *shringar* peak occurs from **07:00 to 10:30 IST** (8,000–8,800 people on normal days), followed by steady decline toward noon. |
| **Midday Closure** | 12:00 – 16:00 | 06:30 – 10:30 UTC | Sanctum closed for afternoon rest. Footfall drops sharply to a **2%–8% non-zero residual** (200–800 people) representing outer corridor staff, security marshals, shade queues, and parked vehicles. Inflow drops to near zero while 12:00–12:30 IST exhibits clearing outflow. |
| **Evening Session** | 16:00 – 21:30 | 10:30 – 16:00 UTC | Temple reopens at 16:00 IST with pre-peak inbound surge (15:30–18:30 IST). Strong evening *sandhya* & *shayan aarti* peak occurs from **18:30 to 20:30 IST** (8,500–9,400 people), tapering off by 21:30 IST closure. |
| **Festival Surge** | Day 5 (Janmashtami) | Full day / peak windows | Search interest increases 12 hours prior (starting Day 4 20:00 UTC); inbound influx surges (+1,100/15min) and physical crowd overflows past 10,000 capacity up to **11,300+** without artificial clamping. |

---

## 6. Shree Somnath Temple Seasonal Operating Hours & Schedules (Asia/Kolkata IST)

**Shree Somnath Temple** (`somnath-temple`, Capacity: 8,000) supports two configurable seasonal modes (**Summer** and **Winter**) with local **Asia/Kolkata (IST, UTC+5:30)** evaluation:

### 6.1 Summer Configuration (Default)
- **Darshan Hours**: 06:00 – 22:00 IST
- **Aarti Schedule**:
  * Morning Aarti (*Prabhat*): 07:00 – 08:00 IST (Peak ~07:15–07:45 IST, ~5,800–6,200 people)
  * Noon Aarti (*Madhyahn*): 11:30 – 12:30 IST (Peak ~12:00 IST, ~4,200–4,600 people)
  * Evening Aarti (*Sandhya*): 19:00 – 20:00 IST
- **Jay Somnath Sound-and-Light Show**: 20:00 – 21:00 IST
- **Sustained Evening Peak**: 19:00 – 21:00 IST combining Aarti darshan and Sound-and-Light show audience (~6,800–7,400 people).
- **Night Closure**: 22:00 – 06:00 IST (2%–4% residual, ~200–320 people for security, premise cleaning, queue staging).

### 6.2 Winter Configuration
- **Darshan Hours**: 06:00 – 21:30 IST
- **Aarti Schedule**:
  * Morning Aarti: 07:00 – 08:00 IST (Higher early morning concentration due to pleasant cooler weather)
  * Noon Aarti: 11:30 – 12:30 IST
  * Evening Aarti: 19:00 – 20:00 IST
- **Jay Somnath Sound-and-Light Show**: 19:30 – 20:30 IST (starts earlier due to earlier winter sunset)
- **Sustained Evening Peak**: 18:30 – 20:30 IST (~7,000–7,500 people).
- **Night Closure**: 21:30 – 06:00 IST (2%–4% residual).

### 6.3 API Season Parameter
Both `GET /api/crowd/live` and `GET /api/crowd/forecast` support an optional `season=summer|winter` query parameter (defaulting safely to `summer` when omitted for backward compatibility). Invalid season parameters return a `400 Bad Request`.



