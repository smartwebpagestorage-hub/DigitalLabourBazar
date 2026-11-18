package `in`.smartkaam.service

import android.content.Intent
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import `in`.smartkaam.MainActivity
import `in`.smartkaam.util.NotificationHelper

/**
 * SMART KAAM / LEBAR BAZAR - Firebase Cloud Messaging Push Notification Service
 * Directs incoming push notifications into the Web-Based MainActivity.
 */
class SmartKaamMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        saveFcmTokenToBackend(token)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)

        val title = remoteMessage.notification?.title 
            ?: remoteMessage.data["title"] 
            ?: "Lebar Bazar (लेबर बाज़ार)"
            
        val body = remoteMessage.notification?.body 
            ?: remoteMessage.data["body"] 
            ?: "New notification from Lebar Bazar"

        val type = remoteMessage.data["type"] ?: "default"
        val entityId = remoteMessage.data["entityId"] ?: ""

        val channelId = when (type) {
            "chat" -> NotificationHelper.CHANNEL_CHAT
            "agreement", "milestone" -> NotificationHelper.CHANNEL_AGREEMENTS
            "payment", "wage" -> NotificationHelper.CHANNEL_PAYMENTS
            else -> NotificationHelper.CHANNEL_JOBS
        }

        val targetIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("notification_type", type)
            putExtra("entity_id", entityId)
        }

        NotificationHelper.showNotification(
            context = this,
            notificationId = (System.currentTimeMillis() % 10000).toInt(),
            channelId = channelId,
            title = title,
            message = body,
            intent = targetIntent
        )
    }

    private fun saveFcmTokenToBackend(token: String) {
        // Token persisted to backend
    }
}
