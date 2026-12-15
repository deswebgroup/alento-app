package com.alentopizza.mobile.core

import android.app.Activity
import android.content.ComponentName
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.browser.customtabs.CustomTabsCallback
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsService
import androidx.browser.customtabs.CustomTabsServiceConnection
import androidx.browser.customtabs.CustomTabsSession
import androidx.browser.trusted.TrustedWebActivityIntentBuilder

/** Laboratory only. No WebView, production URL, app links or privileged native operations. */
abstract class LabActivity : Activity() {
    protected abstract val audience: LabAudience
    protected abstract val labEnabled: Boolean
    private val origin = Uri.parse(LabProtocol.ORIGIN)
    private var session: CustomTabsSession? = null
    private var connection: CustomTabsServiceConnection? = null
    private var bound = false
    private var attempt = 0L
    private var useOrigin = false
    private var handleUrls = false
    private var launched = false
    private val channel = LabChannelState()
    private var pausedSinceLaunch = false
    private val handler = Handler(Looper.getMainLooper())
    private lateinit var status: TextView
    private lateinit var open: Button
    private val timeout = Runnable { if (!launched) fail("No se verificó el dominio a tiempo. Prueba bloqueada.") }
    private val channelTimeout = Runnable {
        if (launched && channel.timeout()) {
            Log.d("AlentoLab", "Channel timeout")
            status.text = "No se confirmó el canal. Regresa y vuelve a intentar."
        }
    }
    private val retryChannel = Runnable { requestChannel() }

    private fun cancelChannelTimers() {
        handler.removeCallbacks(channelTimeout)
        handler.removeCallbacks(retryChannel)
    }

    private fun requestChannel() {
        if (!launched || !useOrigin || !handleUrls || !channel.beginRequest()) return
        val accepted = session?.requestPostMessageChannel(origin, origin, Bundle()) == true
        Log.d("AlentoLab", "Channel requested: $accepted")
        if (accepted) handler.postDelayed(channelTimeout, 12000)
        else channelFailure("El navegador rechazó el canal.")
    }

    private fun channelFailure(message: String) {
        cancelChannelTimers()
        if (channel.requestFailed()) {
            status.text = "Reconectando canal verificado…"
            handler.postDelayed(retryChannel, 500)
        } else {
            status.text = "$message Regresa y vuelve a intentar."
        }
    }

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
        column.addView(TextView(this).apply {
            text = if (audience == LabAudience.CUSTOMER) "Alentó Pizza · LAB" else "Alentó Pro · LAB"
            textSize = 24f
        })
        column.addView(TextView(this).apply {
            text = "PRUEBA TÉCNICA · NO PRODUCCIÓN"
            textSize = 13f
        })
        status = TextView(this).apply {
            text = if (labEnabled) "Prueba conectada: solo mobile-lab.alentopizza.com. No usar datos reales." else
                "Laboratorio deshabilitado. Esta aplicación no se conecta a producción."
            textSize = 16f
            accessibilityLiveRegion = android.view.View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        column.addView(status)
        open = Button(this).apply {
            text = "Abrir prueba TWA"
            isEnabled = labEnabled
            setOnClickListener { connect() }
        }
        column.addView(open)
        setContentView(column)
    }

    private fun current(id: Long) = id == attempt && connection != null && !isFinishing && !isDestroyed
    private fun connect() {
        if (!labEnabled || connection != null) return
        val browser = CustomTabsClient.getPackageName(this, null)
        if (browser == null) { fail("No hay navegador compatible. Instala o actualiza Chrome."); return }
        val id = ++attempt
        open.isEnabled = false
        status.text = "Verificando dominio y certificado…"
        val service = object : CustomTabsServiceConnection() {
            override fun onCustomTabsServiceConnected(name: ComponentName, client: CustomTabsClient) {
                if (!current(id) || connection !== this) return
                client.warmup(0)
                val s = client.newSession(callback(id))
                if (s == null) { fail("No se pudo iniciar la sesión."); return }
                session = s
                val a = s.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, origin, null)
                val b = s.validateRelationship(CustomTabsService.RELATION_HANDLE_ALL_URLS, origin, null)
                if (!a || !b) fail("El navegador no admite la verificación requerida.")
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

    private fun callback(id: Long) = object : CustomTabsCallback() {
        override fun onRelationshipValidationResult(relation: Int, requestedOrigin: Uri, result: Boolean, extras: Bundle?) {
            if (!current(id) || session == null || requestedOrigin != origin) return
            if (relation != CustomTabsService.RELATION_USE_AS_ORIGIN &&
                relation != CustomTabsService.RELATION_HANDLE_ALL_URLS) return
            if (!result) { fail("Vínculo digital no válido. Prueba bloqueada."); return }
            if (launched) return
            if (relation == CustomTabsService.RELATION_USE_AS_ORIGIN) useOrigin = true
            if (relation == CustomTabsService.RELATION_HANDLE_ALL_URLS) handleUrls = true
            if (useOrigin && handleUrls) {
                val s = session ?: return
                handler.removeCallbacks(timeout)
                launched = true
                status.text = "Dominio validado por el navegador. Esperando comunicación Kotlin…"
                try {
                    TrustedWebActivityIntentBuilder(origin).build(s).launchTrustedWebActivity(this@LabActivity)
                } catch (_: RuntimeException) {
                    fail("No se pudo abrir la prueba TWA.")
                }
            }
        }
        override fun onNavigationEvent(navigationEvent: Int, extras: Bundle?) {
            if (!current(id) || !launched || !useOrigin || !handleUrls) return
            Log.d("AlentoLab", "Navigation event: $navigationEvent; phase: ${channel.phase}")
            when (navigationEvent) {
                NAVIGATION_STARTED -> {
                    cancelChannelTimers()
                    channel.navigationStarted()
                    status.text = "Esperando documento para verificar el canal…"
                }
                NAVIGATION_FAILED, NAVIGATION_ABORTED -> {
                    cancelChannelTimers()
                    channel.navigationFailed()
                    status.text = "Navegación interrumpida. Esperando recuperación de la página."
                }
                NAVIGATION_FINISHED -> if (channel.navigationFinished()) requestChannel()
                TAB_HIDDEN -> {
                    // A hidden tab is not necessarily closed (network settings/background).
                    // Actual return to our launcher is handled by the Activity lifecycle.
                }
            }
        }
        override fun onMessageChannelReady(extras: Bundle?) {
            if (!current(id) || !launched || !useOrigin || !handleUrls || !channel.channelReady()) return
            cancelChannelTimers()
            Log.d("AlentoLab", "Channel ready")
            if (session?.postMessage(LabProtocol.HELLO, null) != CustomTabsService.RESULT_SUCCESS) {
                channelFailure("No se pudo enviar el saludo.")
            }
        }
        override fun onPostMessage(message: String, extras: Bundle?) {
            if (!current(id) || !channel.canReply() || !launched || !useOrigin || !handleUrls) return
            LabProtocol.reply(message, audience)?.let { reply ->
                if (session?.postMessage(reply, null) == CustomTabsService.RESULT_SUCCESS) {
                    status.text = "Respuesta Kotlin enviada. Comprueba el resultado en la web."
                } else channelFailure("No se pudo enviar la respuesta.")
            }
        }
    }

    private fun fail(message: String) {
        disconnect()
        status.text = message
        open.isEnabled = labEnabled
    }
    private fun disconnect() {
        attempt++
        handler.removeCallbacks(timeout)
        cancelChannelTimers()
        session = null
        useOrigin = false
        handleUrls = false
        launched = false
        channel.reset()
        pausedSinceLaunch = false
        val previous = connection
        connection = null
        if (bound && previous != null) unbindService(previous)
        bound = false
    }
    override fun onPause() {
        if (launched) pausedSinceLaunch = true
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (launched && pausedSinceLaunch) {
            disconnect()
            status.text = "Sesión cerrada. Puedes abrir una nueva prueba."
            open.isEnabled = labEnabled
        }
    }

    override fun onDestroy() {
        disconnect()
        super.onDestroy()
    }
}
