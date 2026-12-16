package com.alentopizza.mobile.propilot
import org.junit.Assert.*
import org.junit.Test
class PilotTargetTest {
    @Test fun fixedPublicEntry() {
        assertEquals("https://pro.alentopizza.com/", PilotTarget.HOME)
        assertEquals("https://pro.alentopizza.com", PilotTarget.ORIGIN)
    }
    @Test fun rejectsUnverifiedAndOtherOrigins() {
        assertTrue(PilotTarget.accepts(PilotTarget.ORIGIN, true))
        assertFalse(PilotTarget.accepts(PilotTarget.ORIGIN, false))
        for (other in listOf("https://alentopizza.com", "https://clientes.alentopizza.com", "http://pro.alentopizza.com", "https://www.alentopizza.com", "https://mobile-lab.alentopizza.com", "https://alentopizza.com.evil.invalid", "https://alentopizza.com/menu", "https://alentopizza.com/")) {
            assertFalse(PilotTarget.accepts(other, true))
        }
    }
}
