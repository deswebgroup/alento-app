package com.alentopizza.mobile.core

import org.junit.Assert.*
import org.junit.Test

class LabProtocolTest {
    @Test fun audiencesAreSeparate() {
        assertEquals("alento.pong.v1:customer", LabProtocol.reply(LabProtocol.PING, LabAudience.CUSTOMER))
        assertEquals("alento.pong.v1:staff", LabProtocol.reply(LabProtocol.PING, LabAudience.STAFF))
    }
    @Test fun unknownCommandsAreDenied() {
        for (message in listOf("", "alento.ping.v2", "location", "pay", "alento.ping.v1 ", "alento.hello.v1")) {
            assertNull(LabProtocol.reply(message, LabAudience.CUSTOMER))
            assertNull(LabProtocol.reply(message, LabAudience.STAFF))
        }
    }
    @Test fun freshChallengeMatchesOnlyExactFormatAndAudience() {
        val nonce = "0123456789abcdef0123456789abcdef"
        val command = "alento.ping.v2:$nonce"
        assertEquals("alento.pong.v2:customer:$nonce", LabProtocol.reply(command, LabAudience.CUSTOMER))
        assertEquals("alento.pong.v2:staff:$nonce", LabProtocol.reply(command, LabAudience.STAFF))
        for (bad in listOf(command + " ", "alento.ping.v2:", command.uppercase(), command + "00", "alento.ping.v2:" + "g".repeat(32))) {
            assertNull(LabProtocol.reply(bad, LabAudience.CUSTOMER))
        }
    }
    @Test fun originIsLaboratoryOnly() {
        assertEquals("https://mobile-lab.alentopizza.com", LabProtocol.ORIGIN)
        assertNotEquals("https://alentopizza.com", LabProtocol.ORIGIN)
    }
}
