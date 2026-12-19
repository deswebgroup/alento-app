package com.alentopizza.mobile.propilot

import android.app.Activity
import android.content.ComponentName
import android.net.Uri
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.widget.FrameLayout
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
import androidx.browser.customtabs.CustomTabsService
import androidx.browser.customtabs.CustomTabsServiceConnection
import androidx.browser.trusted.TrustedWebActivityIntentBuilder

/** Supervised public browsing only. The website retains all its normal permissions and actions. */
class MainActivity : Activity() {
    private val origin = Uri.parse(PilotTarget.ORIGIN)
    private val home = Uri.parse(PilotTarget.HOME).buildUpon().appendQueryParameter("nativePro", "1").build()
    private val handler = Handler(Looper.getMainLooper())
    private var connection: CustomTabsServiceConnection? = null
    private var bound = false
    private var attempt = 0L
    private var launched = false
    private var useOrigin = false
    private var handleUrls = false
    private var channelReady = false
    private var channelGeneration = 0L
    private var acknowledged = false
    private var paused = false
    private lateinit var status: TextView
    private lateinit var open: Button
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
            contentDescription = "Alentó Pro"
            layoutParams = LinearLayout.LayoutParams(-1, (220 * resources.displayMetrics.density).toInt())
        })
        status = TextView(this).apply {
            text = "Conectando…"
            textSize = 16f
            typeface = Typeface.create("sans-serif", Typeface.NORMAL)
            setPadding(0, 16, 0, 20)
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        column.addView(TextView(this).apply { text = "PRO · Acceso de colaboradores"; textSize = 20f; gravity = Gravity.CENTER; setTextColor(Color.WHITE) })
        column.addView(status)
        progress = ProgressBar(this).apply {
            indeterminateTintList = ColorStateList.valueOf(Color.parseColor("#e51c11"))
        }
        column.addView(progress)
        open = Button(this).apply {
            text = "Reintentar"
            setTextColor(Color.WHITE)
            isAllCaps = false
            textSize = 16f
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            minHeight = (52 * resources.displayMetrics.density).toInt()
            background = RippleDrawable(ColorStateList.valueOf(0x33ffffff), GradientDrawable().apply {
                setColor(Color.parseColor("#b8140c"))
                cornerRadius = 14 * resources.displayMetrics.density
            }, null)
            layoutParams = LinearLayout.LayoutParams(-1, -2)
            visibility = View.GONE
            setOnClickListener { connect() }
        }
        column.addView(open)
        setContentView(FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            addView(BrandBackdrop(this@MainActivity), FrameLayout.LayoutParams(-1, -1))
            addView(ScrollView(this@MainActivity).apply { isFillViewport = true; addView(column) }, FrameLayout.LayoutParams(-1, -1))
        })
        if (savedInstanceState == null) handler.post { if (foreground) connect() } else showRetry("Abre Alentó nuevamente.")
    }

    private class BrandBackdrop(context: Context) : View(context) {
        private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat()
            val h = height.toFloat()
            fun stripe(color: Int, points: FloatArray) {
                paint.color = color
                paint.style = Paint.Style.FILL
                val path = Path().apply {
                    moveTo(points[0], points[1])
                    for (i in 2 until points.size step 2) lineTo(points[i], points[i + 1])
                    close()
                }
                canvas.drawPath(path, paint)
            }
            stripe(0xff450807.toInt(), floatArrayOf(0f, 0f, w, 0f, 0f, h * .17f))
            stripe(0xffb8140c.toInt(), floatArrayOf(0f, 0f, w * .55f, 0f, 0f, h * .09f))
            stripe(0xff450807.toInt(), floatArrayOf(w, h, 0f, h, w, h * .83f))
            stripe(0xffb8140c.toInt(), floatArrayOf(w, h, w * .45f, h, w, h * .91f))
        }
    }

    private fun current(id: Long) = id == attempt && connection != null && !isFinishing && !isDestroyed

    private fun connect() {
        if (connection != null || !foreground) return
        handler.removeCallbacks(retryNetwork)
        if (!online()) {
            showRetry("Sin conexión\nEsperando Internet para continuar…")
            waiting = true
            handler.postDelayed(retryNetwork, 1500)
            return
        }
        waiting = false
        progress.visibility = View.VISIBLE
        open.visibility = View.GONE
        val browser = CustomTabsClient.getPackageName(this, null)
        if (browser == null) { fail("Instala o actualiza un navegador compatible."); return }
        val id = ++attempt
        open.isEnabled = false
        status.text = "Verificando el dominio oficial…"
        val service = object : CustomTabsServiceConnection() {
            override fun onCustomTabsServiceConnected(name: ComponentName, client: CustomTabsClient) {
                if (!current(id) || connection !== this) return
                client.warmup(0)
                val callback = object : CustomTabsCallback() {
                    override fun onRelationshipValidationResult(relation: Int, requestedOrigin: Uri, result: Boolean, extras: Bundle?) {
                        if (!current(id) || !foreground || launched || relation !in listOf(CustomTabsService.RELATION_HANDLE_ALL_URLS, CustomTabsService.RELATION_USE_AS_ORIGIN)) return
                        if (!PilotTarget.accepts(requestedOrigin.toString(), result)) {
                            fail("No se confirmó la asociación con el dominio oficial.")
                            return
                        }
                        if (relation == CustomTabsService.RELATION_USE_AS_ORIGIN) useOrigin = true
                        if (relation == CustomTabsService.RELATION_HANDLE_ALL_URLS) handleUrls = true
                        if (!useOrigin || !handleUrls) return
                        val verified = pilotSession ?: return
                        handler.removeCallbacks(timeout)
                        launched = true
                        status.text = "Bienvenido a Alentó Pro"
                        try {
                            TrustedWebActivityIntentBuilder(home).build(verified).launchTrustedWebActivity(this@MainActivity)
                        } catch (_: RuntimeException) { fail("No se pudo abrir la aplicación web.") }
                    }
                    override fun onNavigationEvent(navigationEvent: Int, extras: Bundle?) {
                        if (!current(id) || !launched || !useOrigin || !handleUrls) return
                        if (navigationEvent == NAVIGATION_STARTED || navigationEvent == NAVIGATION_FAILED || navigationEvent == NAVIGATION_ABORTED) {
                            channelReady = false
                            acknowledged = false
                            channelGeneration++
                        }
                        if (navigationEvent == NAVIGATION_FINISHED) {
                            val generation = ++channelGeneration
                            for (delay in listOf(0L, 1000L, 3000L, 7000L, 12000L)) {
                                handler.postDelayed({
                                    if (current(id) && generation == channelGeneration && !acknowledged) {
                                        val accepted = pilotSession?.requestPostMessageChannel(origin, origin, Bundle()) == true
                                        android.util.Log.i("AlentoProBridge", "channel request accepted=$accepted")
                                    }
                                }, delay)
                            }
                        }
                    }
                    override fun onPostMessage(message: String, extras: Bundle?) {
                        if (!current(id) || !channelReady || message.length > 4096) return
                        val data = try { org.json.JSONObject(message) } catch (_: Exception) { return }
                        if (data.optInt("version") != 1) return
                        when (data.optString("type")) {
                            "BRIDGE_ACK" -> { acknowledged = true; pilotSession?.postMessage("""{"type":"BRIDGE_CONFIRMED","version":1}""", null) }
                            "GPS_STOP" -> stopService(android.content.Intent(this@MainActivity, DriverLocationService::class.java))
                            "GPS_START" -> {
                                val token = data.optString("token")
                                if (token.isBlank() || token.length > 2048) return
                                val intent = android.content.Intent(this@MainActivity, GpsPermissionActivity::class.java).putExtra("credential", token)
                                try { startActivity(intent) } catch (_: RuntimeException) {
                                    pilotSession?.postMessage("""{"type":"GPS_ERROR","version":1}""", null)
                                }
                            }
                        }
                    }
                    override fun onMessageChannelReady(extras: Bundle?) {
                        if (!current(id) || !launched || !useOrigin || !handleUrls) return
                        channelReady = true
                        val generation = channelGeneration
                        for (delay in listOf(0L, 500L, 1500L, 3000L, 6000L)) {
                            handler.postDelayed({
                                if (current(id) && channelReady && generation == channelGeneration && !acknowledged) {
                                    val result = pilotSession?.postMessage("""{"type":"ALENTO_PRO_READY","version":1}""", null)
                                    android.util.Log.i("AlentoProBridge", "hello result=$result")
                                }
                            }, delay)
                        }
                    }
                }
                val s = client.newSession(callback)
                if (s == null) { fail("No se pudo iniciar la sesión del navegador."); return }
                pilotSession = s
                if (!s.validateRelationship(CustomTabsService.RELATION_HANDLE_ALL_URLS, origin, null) || !s.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, origin, null)) {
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
        useOrigin = false
        handleUrls = false
        channelReady = false
        acknowledged = false
        channelGeneration++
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
        open.isEnabled = true
    }
    override fun onPause() {
        foreground = false
        handler.removeCallbacks(retryNetwork)
        if (!launched && connection != null) { disconnect(); showRetry("Reintenta abrir Alentó Pro.") }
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
