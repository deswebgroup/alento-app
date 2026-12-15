package com.alentopizza.mobile.customer

import com.alentopizza.mobile.core.LabActivity
import com.alentopizza.mobile.core.LabAudience

class MainActivity : LabActivity() {
    override val audience = LabAudience.CUSTOMER
    override val labEnabled = BuildConfig.LAB_ENABLED
}
