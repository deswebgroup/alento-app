package com.alentopizza.mobile.pilot

import android.app.Activity
import android.content.ComponentName
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.browser.customtabs.CustomTabsCallback
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent
import androidx.browser.customtabs.CustomTabsService
import androidx.browser.customtabs.CustomTabsServiceConnection
import androidx.browser.trusted.TrustedWebActivityIntentBuilder

/** Supervised public browsing only. The website retains all its normal permissions and actions. */
class MainActivity : Activity() {
    private val origin = Uri.parse(PilotTarget.ORIGIN)
    private val home = Uri.parse(PilotTarget.HOME)
    private val handler = Handler(Looper.getMainLooper())
    private var connection: CustomTabsServiceConnection? = null
    private var bound = false
    private var attempt = 0L
    private var launched = false
    private var paused = false
    private lateinit var status: TextView
    private lateinit var open: Button
    private lateinit var fallback: Button
    private val timeout = Runnable { fail("No se verificó el dominio a tiempo. Reintenta.") }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val p = (24 * resources.displayMetrics.density).toInt()
            setPadding(p, p, p, p)
            setOnApplyWindowInsetsListener { view, insets ->
                @Suppress("DEPRECATION")
                view.setPadding(p + insets.systemWindowInsetLeft, p + insets.systemWindowInsetTop,
                    p + insets.systemWindowInsetRight, p + insets.systemWindowInsetBottom)
                insets
            }
        }
        column.addView(TextView(this).apply { text = "Alentó Pizza · Piloto"; textSize = 24f })
        column.addView(TextView(this).apply { text = "PRUEBA SUPERVISADA · CATÁLOGO REAL"; textSize = 13f })
        status = TextView(this).apply {
            text = "Consulta Alentó Pizza sin iniciar sesión ni confirmar pedidos. No autorices notificaciones durante la prueba."
            textSize = 16f
            accessibilityLiveRegion = android.view.View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        column.addView(status)
        open = Button(this).apply { text = "Abrir Alentó Pizza"; setOnClickListener { connect() } }
        column.addView(open)
        fallback = Button(this).apply {
            text = "Abrir en navegador"
            isEnabled = false
            setOnClickListener {
                // Explicit fallback with browser chrome; never bypass TLS or DAL.
                val browser = CustomTabsClient.getPackageName(this@MainActivity, null)
                if (browser == null) { fail("No hay navegador compatible."); return@setOnClickListener }
                try {
                    CustomTabsIntent.Builder().build().apply {
                        intent.setPackage(browser)
                    }.launchUrl(this@MainActivity, home)
                } catch (_: RuntimeException) { fail("No se pudo abrir el navegador.") }
            }
        }
        column.addView(fallback)
        setContentView(column)
    }

    private fun current(id: Long) = id == attempt && connection != null && !isFinishing && !isDestroyed

    private fun connect() {
        if (connection != null) return
        val browser = CustomTabsClient.getPackageName(this, null)
        if (browser == null) { fail("Instala o actualiza un navegador compatible."); return }
        val id = ++attempt
        open.isEnabled = false
        fallback.isEnabled = false
        status.text = "Verificando el dominio oficial…"
        val service = object : CustomTabsServiceConnection() {
            override fun onCustomTabsServiceConnected(name: ComponentName, client: CustomTabsClient) {
                if (!current(id) || connection !== this) return
                client.warmup(0)
                val callback = object : CustomTabsCallback() {
                    override fun onRelationshipValidationResult(relation: Int, requestedOrigin: Uri, result: Boolean, extras: Bundle?) {
                        if (!current(id) || launched || relation != CustomTabsService.RELATION_HANDLE_ALL_URLS) return
                        if (!PilotTarget.accepts(requestedOrigin.toString(), result)) {
                            fail("No se confirmó la asociación con el dominio oficial.")
                            return
                        }
                        val verified = pilotSession ?: return
                        handler.removeCallbacks(timeout)
                        launched = true
                        status.text = "Dominio verificado. Inicio abierto."
                        try {
                            TrustedWebActivityIntentBuilder(home).build(verified).launchTrustedWebActivity(this@MainActivity)
                        } catch (_: RuntimeException) { fail("No se pudo abrir la aplicación web.") }
                    }
                }
                val s = client.newSession(callback)
                if (s == null) { fail("No se pudo iniciar la sesión del navegador."); return }
                pilotSession = s
                if (!s.validateRelationship(CustomTabsService.RELATION_HANDLE_ALL_URLS, origin, null)) {
                    fail("El navegador no admite la verificación del dominio.")
                }
            }
            override fun onServiceDisconnected(name: ComponentName) {
                if (current(id)) fail("Se perdió la conexión con el navegador.")
            }
        }
        connection = service
        bound = CustomTabsClient.bindCustomTabsService(this, browser, service)
        if (!bound) { fail("No se pudo conectar al navegador."); return }
        handler.postDelayed(timeout, 15000)
    }
    private var pilotSession: androidx.browser.customtabs.CustomTabsSession? = null

    private fun disconnect() {
        attempt++
        handler.removeCallbacks(timeout)
        pilotSession = null
        launched = false
        paused = false
        val previous = connection
        connection = null
        if (bound && previous != null) unbindService(previous)
        bound = false
    }
    private fun fail(message: String) {
        disconnect()
        status.text = message
        open.isEnabled = true
        fallback.isEnabled = true
    }
    override fun onPause() {
        if (launched) paused = true
        super.onPause()
    }
    override fun onResume() {
        super.onResume()
        if (launched && paused) {
            disconnect()
            status.text = "Puedes volver a abrir Alentó Pizza."
            open.isEnabled = true
        }
    }
    override fun onDestroy() {
        disconnect()
        super.onDestroy()
    }
}
