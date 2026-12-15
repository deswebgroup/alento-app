package com.alentopizza.mobile.core

import org.junit.Assert.*
import org.junit.Test

class LabChannelStateTest {
    @Test fun initialAndRecoveredDocumentRequestFreshChannel() {
        val state = LabChannelState()
        assertFalse(state.canReply())
        assertTrue(state.navigationFinished())
        assertTrue(state.beginRequest())
        assertFalse(state.beginRequest())
        assertTrue(state.channelReady())
        assertTrue(state.canReply())
        state.navigationStarted()
        state.navigationFailed()
        assertFalse(state.canReply())
        assertFalse(state.channelReady())
        assertFalse(state.beginRequest())
        assertTrue(state.navigationFinished())
        assertTrue(state.beginRequest())
        assertTrue(state.channelReady())
        assertTrue(state.canReply())
    }

    @Test fun retriesAreBoundedAndOnlyAfterExplicitRejection() {
        val state = LabChannelState()
        assertTrue(state.navigationFinished())
        repeat(3) { i ->
            assertTrue(state.beginRequest())
            assertFalse(state.navigationFinished())
            assertEquals(i < 2, state.requestFailed())
        }
        assertEquals(LabChannelState.Phase.EXHAUSTED, state.phase)
        assertFalse(state.beginRequest())
        assertFalse(state.channelReady())
        state.navigationStarted()
        assertTrue(state.navigationFinished())
        assertTrue(state.beginRequest())
    }

    @Test fun timeoutDoesNotOverlapPendingRequestOrAcceptLateReady() {
        val state = LabChannelState()
        state.navigationFinished()
        state.beginRequest()
        assertTrue(state.timeout())
        assertFalse(state.channelReady())
        assertFalse(state.beginRequest())
        assertFalse(state.canReply())
        state.reset()
        assertFalse(state.channelReady())
    }

    @Test fun failedReplyInvalidatesReadyChannel() {
        val state = LabChannelState()
        state.navigationFinished()
        state.beginRequest()
        state.channelReady()
        assertTrue(state.requestFailed())
        assertFalse(state.canReply())
        assertTrue(state.beginRequest())
        assertTrue(state.channelReady())
    }
}
