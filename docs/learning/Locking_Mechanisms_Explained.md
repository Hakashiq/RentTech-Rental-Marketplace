# Booking Concurrency Protection (Locking Mechanisms)

## 1. Concurrency Risks in P2P Marketplaces
A classic race condition occurs when two distinct renters simultaneously attempt to book the same equipment for overlapping dates. Without concurrency controls, both transactions might query the database, find the item available, and write two conflicting bookings.

To solve this, RentTech implements both **Pessimistic Locking** (for equipment state checks) and **Optimistic Locking** (for concurrent booking updates).

---

## 2. Pessimistic Locking (Select for Update)
Pessimistic Locking intercepts race conditions at the database level by acquiring a write lock on the queried row. Other transactions attempting to read/write that row are blocked until the lock-holding transaction commits or rolls back.

We implement this on the `EquipmentRepository`:
```java
@org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT e FROM Equipment e WHERE e.id = :id AND e.deleted = false")
Optional<Equipment> findActiveByIdForUpdate(@Param("id") Long id);
```

### When is it used?
When creating a booking request, we load the `Equipment` entity using `findActiveByIdForUpdate()`. This blocks concurrent transactions from checking and writing bookings for this equipment, preventing double-bookings.

---

## 3. Optimistic Locking (@Version)
Optimistic Locking assumes conflicts are rare but detects them during writes by comparing record version numbers. It avoids heavy database locks and is highly scalable.

We implement this on the `Booking` entity:
```java
@Version
private Integer version;
```

### How it works:
1. User A and User B fetch Booking ID 5 (Version 1).
2. User A accepts the booking. The version updates to 2.
3. User B attempts to reject the booking. The query compares version 1 (which it loaded) with version 2 (currently in DB).
4. Hibernate throws `ObjectOptimisticLockingFailureException` to reject the late request.
5. The `GlobalExceptionHandler` converts this error into a friendly HTTP 409 Conflict response.
