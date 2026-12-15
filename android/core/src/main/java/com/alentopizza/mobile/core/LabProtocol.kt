package com.alentopizza.mobile.core

enum class LabAudience(val wire: String) { CUSTOMER("customer"), STAFF("staff") }

/** No authentication, identifiers, secrets or business operations are accepted. */
object LabProtocol {
    const val ORIGIN = "https://mobile-lab.alentopizza.com"
    const val HELLO = "alento.hello.v1"
    const val PING = "alento.ping.v1"
    private val challenge = Regex("alento\\.ping\\.v2:([0-9a-f]{32})")

    fun reply(message: String, audience: LabAudience): String? {
        if (message == PING) return "alento.pong.v1:" + audience.wire
        if (message.length != 47) return null
        val nonce = challenge.matchEntire(message)?.groupValues?.get(1) ?: return null
        return "alento.pong.v2:" + audience.wire + ":" + nonce
    }
}
