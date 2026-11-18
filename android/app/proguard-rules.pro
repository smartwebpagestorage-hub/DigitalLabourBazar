# SMART KAAM (स्मार्ट काम) - Play Store Production Proguard & R8 Rules (Section 19)

# 1. Preserve Application & Model Classes
-keep class in.smartkaam.data.model.** { *; }
-keep class in.smartkaam.SmartKaamApp { *; }

# 2. Firebase SDK Rules (Auth, Firestore, Storage, Messaging, AppCheck)
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod

-dontwarn com.google.firebase.**
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# 3. Android Jetpack WorkManager
-keep class androidx.work.** { *; }
-keep class in.smartkaam.worker.OfflineSyncWorker { *; }

# 4. Kotlin Coroutines
-keepnames class kotlinx.coroutines.internal.MainDispatcherFactory {}
-keepnames class kotlinx.coroutines.CoroutineExceptionHandler {}
-dontwarn kotlinx.coroutines.**

# 5. Serialization & JSON
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    !static !transient <fields>;
    !private <fields>;
    !static !transient <methods>;
    !private <methods>;
}

