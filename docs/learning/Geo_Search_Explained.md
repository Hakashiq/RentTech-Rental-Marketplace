# Geo-Location Search (Radius Based)

## 1. What is Radius-Based Search?
In a standard peer-to-peer (P2P) marketplace, users prefer discovering equipment close to their actual physical location rather than just filtering by an entire city. Geo-Location Search allows a user to query: *"Show me all available cameras within 5 km of my current coordinates."*

This feature is built using **geographic coordinates (Latitude and Longitude)** stored in decimal degrees.

---

## 2. Mathematical Foundation: The Haversine Formula
To calculate the distance between two points on the surface of a sphere (like Earth) given their latitudes and longitudes, we use the **Haversine Formula**:

\[
d = 2r \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1) \cos(\varphi_2) \sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)
\]

Where:
* \(\varphi_1, \varphi_2\) are the latitudes of the two points in radians.
* \(\Delta \varphi\) is the difference between the latitudes.
* \(\Delta \lambda\) is the difference between the longitudes.
* \(r\) is the radius of the Earth (approximately \(6371\text{ km}\)).

---

## 3. Database Execution
Instead of loading thousands of listings and doing distance math in Java (which causes high memory overhead), the calculations are pushed directly to the MySQL database level using a **Native SQL Query** featuring the Haversine formula inside the `HAVING` clause:

```sql
SELECT *, 
       (6371 * acos(cos(radians(:userLat)) * cos(radians(latitude)) * cos(radians(longitude) - radians(:userLng)) + sin(radians(:userLat)) * sin(radians(latitude)))) AS distance 
FROM equipments 
WHERE deleted = false AND availability_status = 'AVAILABLE'
HAVING distance <= :radius 
ORDER BY distance ASC
```

### Why use `HAVING` instead of `WHERE`?
In SQL, the `WHERE` clause filters rows before columns or aliases are computed. Because `distance` is a calculated alias computed in the `SELECT` clause, it is not available to the `WHERE` clause. The `HAVING` clause runs after the query selection, allowing us to filter by the dynamically calculated `distance` alias.

---

## 4. Frontend Integration
1. **HTML5 Geolocation API**: The client browser requests permissions to fetch the user's current GPS position via `navigator.geolocation.getCurrentPosition()`.
2. **Radius Slider**: An interactive slider lets users configure distance thresholds (e.g., 1km, 5km, 10km, 25km).
3. **Distance Badges**: Search listing card items display calculated distances to allow quick comparison.
