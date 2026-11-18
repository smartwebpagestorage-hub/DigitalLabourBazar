package `in`.smartkaam

import android.app.Application
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import com.google.firebase.FirebaseApp
import `in`.smartkaam.util.NotificationHelper
import `in`.smartkaam.worker.OfflineSyncWorker
import java.util.concurrent.TimeUnit

class SmartKaamApp : Application() {
    override fun onCreate() {
        super.onCreate()
        try {
            FirebaseApp.initializeApp(this)
        } catch (e: Exception) {
            // Ignored
        }

        // Initialize Android 8.0+ High Priority Notification Channels
        NotificationHelper.createNotificationChannels(this)

        // Schedule Periodic Background Offline Sync Worker
        scheduleBackgroundOfflineSync()
    }

    private fun scheduleBackgroundOfflineSync() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val syncWorkRequest = PeriodicWorkRequest.Builder(
            OfflineSyncWorker::class.java,
            15,
            TimeUnit.MINUTES
        )
            .setConstraints(constraints)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "smart_kaam_offline_sync",
            ExistingPeriodicWorkPolicy.KEEP,
            syncWorkRequest
        )
    }
}
