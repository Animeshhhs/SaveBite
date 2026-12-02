package com.savebite.app;

import org.junit.jupiter.api.Test;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class OrganisationTest {

    @Test
    void testOrganisationStateAndGetters() {
        Organisation org = new Organisation();
        UserAccount user = new UserAccount();
        UUID orgId = UUID.randomUUID();

        org.setOrgId(orgId);
        org.setUser(user);
        org.setName("Patna Food Bank");
        org.setLocationText("Patna, Bihar");
        org.setBillingEmail("billing@patnafood.org");

        assertEquals(orgId, org.getOrgId());
        assertEquals(user, org.getUser());
        assertEquals("Patna Food Bank", org.getName());
        assertEquals("Patna, Bihar", org.getLocationText());
        assertEquals("billing@patnafood.org", org.getBillingEmail());
    }

    @Test
    void testDefaults() {
        Organisation org = new Organisation();

        assertNotNull(org.getCreatedAt(), "CreatedAt should be auto-initialized");
    }
}
