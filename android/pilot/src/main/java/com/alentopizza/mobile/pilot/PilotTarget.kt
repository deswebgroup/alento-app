package com.alentopizza.mobile.pilot

internal object PilotTarget {
    const val ORIGIN = "https://alentopizza.com"
    const val MENU = "$ORIGIN/menu"
    // No caller-supplied URLs, native message bridge or authentication.
    fun accepts(origin: String, verified: Boolean) = verified && origin == ORIGIN
}
