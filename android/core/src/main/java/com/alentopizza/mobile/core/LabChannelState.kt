package com.alentopizza.mobile.core

/** Main-thread state for one verified browser session. Never grants business permissions. */
internal class LabChannelState {
    enum class Phase { WAITING_DOCUMENT, SUSPENDED, REQUESTABLE, REQUESTED, READY, EXHAUSTED }
    var phase = Phase.WAITING_DOCUMENT
        private set
    private var requests = 0

    fun reset() {
        phase = Phase.WAITING_DOCUMENT
        requests = 0
    }

    fun navigationStarted() = reset()

    fun navigationFailed() {
        phase = Phase.SUSPENDED
        requests = 0
    }

    fun navigationFinished(): Boolean {
        if (phase != Phase.WAITING_DOCUMENT && phase != Phase.SUSPENDED) return false
        phase = Phase.REQUESTABLE
        return true
    }

    fun beginRequest(): Boolean {
        if (phase != Phase.REQUESTABLE || requests >= 3) return false
        requests++
        phase = Phase.REQUESTED
        return true
    }

    fun channelReady(): Boolean {
        if (phase != Phase.REQUESTED) return false
        phase = Phase.READY
        return true
    }

    /** Retry only when rejection is explicit; never overlap accepted requests. */
    fun requestFailed(): Boolean {
        if (phase != Phase.REQUESTED && phase != Phase.READY) return false
        phase = if (requests < 3) Phase.REQUESTABLE else Phase.EXHAUSTED
        return phase == Phase.REQUESTABLE
    }

    fun timeout(): Boolean {
        if (phase != Phase.REQUESTED) return false
        phase = Phase.EXHAUSTED
        return true
    }

    fun canReply() = phase == Phase.READY
}
