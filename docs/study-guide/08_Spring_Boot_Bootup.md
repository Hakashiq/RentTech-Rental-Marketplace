# Spring Boot Bootup

## 1. Introduction
This document details what happens when you run the Spring Boot application, from main() execution to a ready server.

## 2. Why do we need it?
Analogy: Opening a restaurant in the morning. Turn on lights (JVM startup), assemble staff (Bean creation), check inventory (Component scan), configure security guards (Filter chain), and open the doors (Tomcat binding).

## 3. Where is it located?
com.renttech.RentTechApplication.java

## 4. Code Flow
main() -> SpringApplication.run() -> ApplicationContext Initialization -> Component Scan -> Bean Creation & Dependency Injection -> DatabaseSchemaUpdater execution -> Embedded Tomcat startup -> Port Binding -> Ready.

## 5. Class-by-Class Explanation
RentTechApplication: Main startup bootstrap.
DatabaseSchemaUpdater: CommandLineRunner bean executing schema alterations on startup.

## 6. Method-by-Method Explanation
main(): Starts the JVM and context.
run(): Bootstraps the application, scans packages, and runs initial beans.

## 7. Database Interaction
JPA checks connection pool on boot. Hibernate runs validations matching entities to tables.

## 8. Request Example
Console Log: 'Started RentTechApplication in X seconds (JVM running for Y)'

## 9. Internal Execution
1. JVM starts.
2. ApplicationContext initialized.
3. Scans @Component, @Service, @RestController.
4. Resolves dependencies and injects beans.
5. Tomcat starts on port 8080.

## 10. Common Bugs
Startup failure due to database connection timeout. Solution: Confirm MySQL is running and details in application-dev.yml are correct.

## 11. Interview Questions
Q1: What does @SpringBootApplication encapsulate?
Answer: @Configuration, @EnableAutoConfiguration, and @ComponentScan.

## 12. Summary
Key Takeaways: Bootup involves context preparation, bean injection, database validation, and embedded servlet server initialization.
