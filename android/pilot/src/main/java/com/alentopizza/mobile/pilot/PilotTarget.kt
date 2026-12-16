package com.alentopizza.mobile.pilot

internal object PilotTarget {
    const val ORIGIN = "https://clientes.alentopizza.com"
    const val HOME = "$ORIGIN/"
    // No caller-supplied URLs, native message bridge or authentication.
    fun accepts(origin: String, verified: Boolean) = verified && origin == ORIGIN
}
