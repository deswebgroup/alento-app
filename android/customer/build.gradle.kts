plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.alentopizza.mobile.customer"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.alentopizza.mobile.customer.lab"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = if (providers.gradleProperty("enableMobileLab").orNull == "true") "0.3.0-lab-connected" else "0.3.0-lab"
        buildConfigField("boolean", "LAB_ENABLED", (providers.gradleProperty("enableMobileLab").orNull == "true").toString())
    }
    buildFeatures { buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
androidComponents {
    beforeVariants(selector().withBuildType("release")) { it.enable = false }
}
kotlin { jvmToolchain(17) }
dependencies { implementation(project(":core")) }
