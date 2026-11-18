package `in`.smartkaam.util

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import `in`.smartkaam.R

object NotificationHelper {

    const val CHANNEL_JOBS = "channel_jobs"
    const val CHANNEL_CHAT = "channel_chat"
    const val CHANNEL_AGREEMENTS = "channel_agreements"
    const val CHANNEL_PAYMENTS = "channel_payments"

    fun createNotificationChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val jobsChannel = NotificationChannel(
                CHANNEL_JOBS,
                "Job Alerts & Bids (काम व निविदाएं)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifications for new construction jobs and quotes in Faridabad"
                enableVibration(true)
            }

            val chatChannel = NotificationChannel(
                CHANNEL_CHAT,
                "Chat Messages (संदेश व चैट)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Direct chat messages between customers and service providers"
                enableVibration(true)
            }

            val agreementsChannel = NotificationChannel(
                CHANNEL_AGREEMENTS,
                "Contracts & Milestones (अनुबंध व माइलस्टोन)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Site milestone completions, digital signatures, and approvals"
                enableVibration(true)
            }

            val paymentsChannel = NotificationChannel(
                CHANNEL_PAYMENTS,
                "Payments & Wages (मजदूरी व भुगतान)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Direct payment vouchers and daily wage receipts"
                enableVibration(true)
            }

            notificationManager.createNotificationChannels(
                listOf(jobsChannel, chatChannel, agreementsChannel, paymentsChannel)
            )
        }
    }

    fun showNotification(
        context: Context,
        notificationId: Int,
        channelId: String,
        title: String,
        message: String,
        intent: Intent? = null
    ) {
        val pendingIntent = if (intent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, notificationId, intent, flags)
        } else {
            null
        }

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)

        if (pendingIntent != null) {
            builder.setContentIntent(pendingIntent)
        }

        try {
            val notificationManager = NotificationManagerCompat.from(context)
            notificationManager.notify(notificationId, builder.build())
        } catch (e: SecurityException) {
            // Android 13+ POST_NOTIFICATIONS permission not yet granted by user
        }
    }
}
