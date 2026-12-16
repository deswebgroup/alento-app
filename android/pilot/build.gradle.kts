plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.alentopizza.mobile.pilot"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.alentopizza.mobile.customer.pilot"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = "0.1.2-pilot"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
androidComponents {
    beforeVariants(selector().withBuildType("debug")) { it.enable = false }
}
kotlin { jvmToolchain(17) }
dependencies {
    implementation("androidx.browser:browser:1.9.0")
    testImplementation("junit:junit:4.13.2")
}
