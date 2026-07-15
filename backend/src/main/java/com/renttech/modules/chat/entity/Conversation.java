package com.renttech.modules.chat.entity;

import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.user.entity.User;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "conversations",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"equipment_id", "renter_id"})
    },
    indexes = {
        @Index(name = "idx_conv_equipment", columnList = "equipment_id"),
        @Index(name = "idx_conv_owner", columnList = "owner_id"),
        @Index(name = "idx_conv_renter", columnList = "renter_id")
    }
)
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "last_message_at")
    private LocalDateTime lastMessageAt;

    public Conversation() {}

    public Conversation(Equipment equipment, User owner, User renter) {
        this.equipment = equipment;
        this.owner = owner;
        this.renter = renter;
        this.lastMessageAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Equipment getEquipment() { return equipment; }
    public void setEquipment(Equipment equipment) { this.equipment = equipment; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public User getRenter() { return renter; }
    public void setRenter(User renter) { this.renter = renter; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(LocalDateTime lastMessageAt) { this.lastMessageAt = lastMessageAt; }

    public static ConversationBuilder builder() {
        return new ConversationBuilder();
    }

    public static class ConversationBuilder {
        private Equipment equipment;
        private User owner;
        private User renter;
        private LocalDateTime lastMessageAt;

        public ConversationBuilder equipment(Equipment equipment) {
            this.equipment = equipment;
            return this;
        }

        public ConversationBuilder owner(User owner) {
            this.owner = owner;
            return this;
        }

        public ConversationBuilder renter(User renter) {
            this.renter = renter;
            return this;
        }

        public ConversationBuilder lastMessageAt(LocalDateTime lastMessageAt) {
            this.lastMessageAt = lastMessageAt;
            return this;
        }

        public Conversation build() {
            Conversation conv = new Conversation(equipment, owner, renter);
            if (lastMessageAt != null) {
                conv.setLastMessageAt(lastMessageAt);
            }
            return conv;
        }
    }
}
