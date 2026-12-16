package com.alentopizza.mobile.pilot

import android.app.Activity
import android.content.ComponentName
import android.net.Uri
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Color
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.ScrollView
import android.widget.ProgressBar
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
    private var waiting = false
    private var foreground = false
    private lateinit var progress: ProgressBar
    private val retryNetwork = object : Runnable {
        override fun run() {
            if (!foreground || !waiting) return
            if (online()) connect() else handler.postDelayed(this, 1500)
        }
    }
    private fun online(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val caps = cm.getNetworkCapabilities(cm.activeNetwork)
        return caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true
    }
    private val timeout = Runnable { fail("No se verificó el dominio a tiempo. Reintenta.") }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.BLACK)
            val p = (24 * resources.displayMetrics.density).toInt()
            setPadding(p, p, p, p)
            setOnApplyWindowInsetsListener { view, insets ->
                @Suppress("DEPRECATION")
                view.setPadding(p + insets.systemWindowInsetLeft, p + insets.systemWindowInsetTop,
                    p + insets.systemWindowInsetRight, p + insets.systemWindowInsetBottom)
                insets
            }
        }
        column.addView(ImageView(this).apply {
            setImageResource(R.drawable.alento_logo)
            scaleType = ImageView.ScaleType.FIT_CENTER
            contentDescription = "Alentó Pizza"
            layoutParams = LinearLayout.LayoutParams(-1, (220 * resources.displayMetrics.density).toInt())
        })
        status = TextView(this).apply {
            text = "Conectando…"
            textSize = 16f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        column.addView(status)
        progress = ProgressBar(this).apply {
            indeterminateTintList = ColorStateList.valueOf(Color.parseColor("#e51c11"))
        }
        column.addView(progress)
        open = Button(this).apply {
            text = "Reintentar"
            setTextColor(Color.WHITE)
            backgroundTintList = ColorStateList.valueOf(Color.parseColor("#b8140c"))
            visibility = View.GONE
            setOnClickListener { connect() }
        }
        column.addView(open)
        fallback = Button(this).apply {
            text = "Abrir en navegador"
            isEnabled = false
            visibility = View.GONE
            setTextColor(Color.WHITE)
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
        setContentView(ScrollView(this).apply { isFillViewport = true; setBackgroundColor(Color.BLACK); addView(column) })
        if (savedInstanceState == null) handler.post { if (foreground) connect() } else showRetry("Abre Alentó nuevamente.")
    }

    private fun current(id: Long) = id == attempt && connection != null && !isFinishing && !isDestroyed

    private fun connect() {
        if (connection != null || !foreground) return
        handler.removeCallbacks(retryNetwork)
        if (!online()) {
            showRetry("Sin conexión. Esperando Internet…")
            waiting = true
            handler.postDelayed(retryNetwork, 1500)
            return
        }
        waiting = false
        progress.visibility = View.VISIBLE
        open.visibility = View.GONE
        fallback.visibility = View.GONE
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
                        if (!current(id) || !foreground || launched || relation != CustomTabsService.RELATION_HANDLE_ALL_URLS) return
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
        showRetry(message)
    }
    private fun showRetry(message: String) {
        status.text = message
        progress.visibility = View.GONE
        open.visibility = View.VISIBLE
        fallback.visibility = View.VISIBLE
        open.isEnabled = true
        fallback.isEnabled = true
    }
    override fun onPause() {
        foreground = false
        handler.removeCallbacks(retryNetwork)
        if (!launched && connection != null) { disconnect(); showRetry("Reintenta abrir Alentó Pizza.") }
        if (launched) paused = true
        super.onPause()
    }
    override fun onResume() {
        super.onResume()
        foreground = true
        if (launched && paused) {
            disconnect()
            finish()
        } else if (waiting) handler.post(retryNetwork)
    }
    override fun onDestroy() {
        handler.removeCallbacks(retryNetwork)
        disconnect()
        super.onDestroy()
    }
}
