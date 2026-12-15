package com.alentopizza.mobile.core

enum class LabAudience(val wire: String) { CUSTOMER("customer"), STAFF("staff") }

/** No authentication, identifiers, secrets or business operations are accepted. */
object LabProtocol {
    const val ORIGIN = "https://mobile-lab.alentopizza.com"
    const val HELLO = "alento.hello.v1"
    const val PING = "alento.ping.v1"
    fun reply(message: String, audience: LabAudience): String? =
        if (message == PING) "alento.pong.v1:" + audience.wire else null
}
