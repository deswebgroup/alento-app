package com.alentopizza.mobile.propilot

import android.Manifest
import android.app.*
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.IBinder
import android.os.Looper
import java.net.URL
import javax.net.ssl.HttpsURLConnection
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import org.json.JSONObject

/** Internal foreground location transport. Requires a scoped credential from the verified web flow. */
class DriverLocationService : Service(), LocationListener {
    private val worker = Executors.newSingleThreadExecutor()
    private val busy = AtomicBoolean(false)
    @Volatile private var credential: String? = null
    private var manager: LocationManager? = null
    override fun onBind(intent: Intent?): IBinder? = null
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "STOP") { stopSelf(); return START_NOT_STICKY }
        val token = intent?.getStringExtra("credential")
        if (token.isNullOrBlank() || token.length > 2048 || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            stopSelf(); return START_NOT_STICKY
        }
        credential = token
        val notifications = getSystemService(NotificationManager::class.java)
        notifications.createNotificationChannel(NotificationChannel("driver_gps", "Seguimiento de reparto", NotificationManager.IMPORTANCE_LOW))
        val stop = PendingIntent.getService(this, 1, Intent(this, DriverLocationService::class.java).setAction("STOP"), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val notification = Notification.Builder(this, "driver_gps")
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setContentTitle("Alentó Pro · Seguimiento activo")
            .setContentText("Compartiendo ubicación durante el reparto")
            .setOngoing(true).addAction(Notification.Action.Builder(null, "Detener", stop).build()).build()
        try {
            startForeground(71, notification)
            manager = getSystemService(LocationManager::class.java)
            manager?.removeUpdates(this)
            if (manager?.isProviderEnabled(LocationManager.GPS_PROVIDER) != true) { stopSelf(); return START_NOT_STICKY }
            manager?.requestLocationUpdates(LocationManager.GPS_PROVIDER, 10000L, 0f, this, Looper.getMainLooper())
        } catch (_: RuntimeException) { stopSelf() }
        return START_NOT_STICKY
    }
    override fun onLocationChanged(location: Location) {
        val token = credential ?: return
        if (System.currentTimeMillis() - location.time > 30000L || !busy.compareAndSet(false, true)) return
        worker.execute {
            var connection: HttpsURLConnection? = null
            try {
                val body = JSONObject().put("latitude", location.latitude).put("longitude", location.longitude)
                if (location.hasAccuracy()) body.put("accuracy", location.accuracy.toDouble())
                connection = URL("https://pro.alentopizza.com/api/repartidor/location").openConnection() as HttpsURLConnection
                connection.instanceFollowRedirects = false
                connection.connectTimeout = 8000
                connection.readTimeout = 8000
                connection.requestMethod = "POST"
                connection.setRequestProperty("Authorization", "Bearer " + token)
                connection.setRequestProperty("Content-Type", "application/json")
                connection.doOutput = true
                connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
                val status = connection.responseCode
                if (status in listOf(401, 403, 404, 409)) stopSelf()
                else if (status == 200) {
                    val response = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
                    val renewed = response.optString("renewedToken", "")
                    if (renewed.isNotBlank() && renewed.length <= 2048 && credential == token) credential = renewed
                }
            } catch (_: java.io.IOException) {
                // Next fresh location retries; never replay stale coordinates.
            } finally { connection?.disconnect(); busy.set(false) }
        }
    }
    override fun onProviderDisabled(provider: String) { if (provider == LocationManager.GPS_PROVIDER) stopSelf() }
    override fun onDestroy() {
        credential = null
        manager?.removeUpdates(this)
        worker.shutdownNow()
        super.onDestroy()
    }
}
