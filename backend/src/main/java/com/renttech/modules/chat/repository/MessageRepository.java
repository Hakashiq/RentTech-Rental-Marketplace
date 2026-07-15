package com.renttech.modules.chat.repository;

import com.renttech.modules.chat.entity.Message;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByConversationIdOrderByCreatedAtAsc(Long conversationId);

    @Query("SELECT m FROM Message m WHERE m.conversation.id = :conversationId ORDER BY m.createdAt DESC")
    List<Message> findLatestMessages(@Param("conversationId") Long conversationId, Pageable pageable);

    default Message findLatestMessage(Long conversationId) {
        List<Message> latest = findLatestMessages(conversationId, org.springframework.data.domain.PageRequest.of(0, 1));
        return latest.isEmpty() ? null : latest.get(0);
    }

    @Query("SELECT m FROM Message m WHERE m.conversation.id = :conversationId AND m.isRead = false")
    List<Message> findByConversationIdAndIsReadFalse(@Param("conversationId") Long conversationId);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.conversation.id = :conversationId AND m.sender.id != :senderId AND m.isRead = false")
    long countUnreadMessages(@Param("conversationId") Long conversationId, @Param("senderId") Long senderId);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.conversation.owner.id = :userId OR m.conversation.renter.id = :userId")
    long countTotalUserMessages(@Param("userId") Long userId);
}
