package com.savebite.app;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class UserAccountRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private UserAccountRepository userRepo;

    @Test
    void testSaveAndFindByEmail() {
        UserAccount user = new UserAccount();
        user.setEmail("test@savebite.test");
        user.setPasswordHash("hash123");
        user.setRole(UserAccount.Role.SELLER);
        entityManager.persistAndFlush(user);

        Optional<UserAccount> found = userRepo.findByEmail("test@savebite.test");

        assertTrue(found.isPresent());
        assertEquals("test@savebite.test", found.get().getEmail());
        assertEquals(UserAccount.Role.SELLER, found.get().getRole());
    }

    @Test
    void testExistsByEmail() {
        UserAccount user = new UserAccount();
        user.setEmail("exists@savebite.test");
        user.setPasswordHash("hash");
        user.setRole(UserAccount.Role.ORG_ADMIN);
        entityManager.persistAndFlush(user);

        assertTrue(userRepo.existsByEmail("exists@savebite.test"));
        assertFalse(userRepo.existsByEmail("notfound@savebite.test"));
    }

    @Test
    void testUniqueEmailConstraint() {
        UserAccount user1 = new UserAccount();
        user1.setEmail("duplicate@savebite.test");
        user1.setPasswordHash("hash1");
        user1.setRole(UserAccount.Role.SELLER);
        entityManager.persistAndFlush(user1);

        UserAccount user2 = new UserAccount();
        user2.setEmail("duplicate@savebite.test"); // Same email
        user2.setPasswordHash("hash2");
        user2.setRole(UserAccount.Role.ORG_ADMIN);

        assertThrows(DataIntegrityViolationException.class, () -> {
            userRepo.saveAndFlush(user2);
        }, "Should throw exception due to unique email constraint");
    }
}