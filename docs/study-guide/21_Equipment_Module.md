# Equipment Listing Module

## 1. Introduction
This guide explains the equipment listing catalog, image uploads, and soft deletion rules.

## 2. Why do we need it?
Analogy: Classified ads. An advertiser posts details and photos of a camera. If they cancel the ad, we hide it from readers (soft-delete), but old records are kept for receipts archiving.

## 3. Where is it located?
com.renttech.modules.equipment/

## 4. Code Flow
Owner lists equipment -> validation checks -> saved in active status -> Owner uploads up to 5 photos -> Catalog search serves listings.

## 5. Class-by-Class Explanation
Equipment: Holds listing fields.
EquipmentImage: Relational model holding image paths.
EquipmentService: Coordinates creations, updates, and soft deletes.

## 6. Method-by-Method Explanation
createEquipment(): Saves listings.
updateEquipment(): Edits fields.
deleteEquipment(): Marks deleted flag to true.

## 7. Database Interaction
Manipulates equipments and equipment_images tables. Filters out soft-deleted items during catalog queries.

## 8. Request Example
Request: POST /equipment
Body: { title: 'DSLR', dailyRentalPrice: 1000.0, city: 'Coimbatore', area: 'Peelamedu' }

## 9. Internal Execution
Database uses soft deletes by checking 'deleted = false' on active listings. Saves files on local storage under uploads/equipment/{equipmentId}/.

## 10. Common Bugs
Cascade deletion of equipment wipes old billing records. Solution: Apply soft delete flag to isolate listings without corrupting references.

## 11. Interview Questions
Q1: Explain how soft deletes are implemented in RentTech.
Answer: We add a 'deleted' boolean column. Instead of executing SQL DELETE, we set 'deleted = true' and filter it out in active queries.

## 12. Summary
Key Takeaways: Equipment listings carry price rates, locations, and images, protected by soft deletion rules.
