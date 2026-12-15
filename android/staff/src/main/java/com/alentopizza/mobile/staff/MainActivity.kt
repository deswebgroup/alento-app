package com.alentopizza.mobile.staff

import com.alentopizza.mobile.core.LabActivity
import com.alentopizza.mobile.core.LabAudience

class MainActivity : LabActivity() {
    override val audience = LabAudience.STAFF
    override val labEnabled = BuildConfig.LAB_ENABLED
}
