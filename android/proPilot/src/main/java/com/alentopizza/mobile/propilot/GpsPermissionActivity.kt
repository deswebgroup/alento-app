package com.alentopizza.mobile.propilot

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Build
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class GpsPermissionActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val token = intent.getStringExtra("credential")
        if (token.isNullOrBlank() || token.length > 2048) { finish(); return }
        setContentView(LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(32, 64, 32, 32)
            addView(TextView(this@GpsPermissionActivity).apply { text = "Alentó Pro: comparte tu ubicación durante el reparto, incluso con la pantalla bloqueada." })
            addView(Button(this@GpsPermissionActivity).apply {
                text = "Permitir e iniciar seguimiento"
                setOnClickListener {
                    val permissions = mutableListOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
                    if (Build.VERSION.SDK_INT >= 33) permissions.add(Manifest.permission.POST_NOTIFICATIONS)
                    requestPermissions(permissions.toTypedArray(), 71)
                }
            })
            addView(Button(this@GpsPermissionActivity).apply { text = "Cancelar"; setOnClickListener { finish() } })
        })
    }
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != 71) return
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED &&
            (Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)) {
            try { startForegroundService(Intent(this, DriverLocationService::class.java).putExtra("credential", intent.getStringExtra("credential"))) } catch (_: RuntimeException) { }
        }
        finish()
    }
}
