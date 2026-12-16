package com.alentopizza.mobile.pilot
import org.junit.Assert.*
import org.junit.Test
class PilotTargetTest {
    @Test fun fixedPublicEntry() {
        assertEquals("https://clientes.alentopizza.com/", PilotTarget.HOME)
        assertEquals("https://clientes.alentopizza.com", PilotTarget.ORIGIN)
    }
    @Test fun rejectsUnverifiedAndOtherOrigins() {
        assertTrue(PilotTarget.accepts(PilotTarget.ORIGIN, true))
        assertFalse(PilotTarget.accepts(PilotTarget.ORIGIN, false))
        for (other in listOf("https://alentopizza.com", "https://pro.alentopizza.com", "http://clientes.alentopizza.com", "https://clientes.alentopizza.com/", "https://clientes.alentopizza.com/menu", "https://clientes.alentopizza.com.evil.invalid", "http://alentopizza.com", "https://www.alentopizza.com", "https://mobile-lab.alentopizza.com", "https://alentopizza.com.evil.invalid", "https://alentopizza.com/menu", "https://alentopizza.com/")) {
            assertFalse(PilotTarget.accepts(other, true))
        }
    }
}
