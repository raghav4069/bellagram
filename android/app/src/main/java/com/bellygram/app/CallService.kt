package com.bellygram.app

import android.app.*
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.*
import androidx.core.app.NotificationCompat
import okhttp3.*
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** Keeps a socket open so incoming calls ring on the lock screen and home screen. */
class CallService : Service() {
    private val client = OkHttpClient.Builder().pingInterval(30, TimeUnit.SECONDS).build()
    private val handler = Handler(Looper.getMainLooper())
    private var socket: WebSocket? = null
    private val nm by lazy { getSystemService(NotificationManager::class.java) }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(NotificationChannel("bg", "Call connection", NotificationManager.IMPORTANCE_MIN))
            val calls = NotificationChannel("calls", "Incoming calls", NotificationManager.IMPORTANCE_HIGH)
            calls.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build())
            calls.enableVibration(true)
            nm.createNotificationChannel(calls)
        }
        startForeground(1, NotificationCompat.Builder(this, "bg").setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle("Bellygram is ready for calls").build())
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        socket?.cancel()
        connect()
        return START_STICKY
    }

    private fun connect() {
        val token = getSharedPreferences("bg", MODE_PRIVATE).getString("t", "") ?: ""
        if (token.isEmpty()) { stopSelf(); return }
        socket = client.newWebSocket(Request.Builder().url("wss://" + getString(R.string.app_host) + "/ws").build(), object : WebSocketListener() {
            override fun onOpen(webSocket: WebSocket, response: Response) { webSocket.send(token) }
            override fun onMessage(webSocket: WebSocket, text: String) {
                val m = try { JSONObject(text) } catch (e: Exception) { return }
                when (m.optString("action")) {
                    "offer" -> if (!MainActivity.visible) ring(m.optString("from"))
                    "end", "reject", "handled" -> nm.cancel(2)
                }
            }
            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) { retry(webSocket) }
            override fun onClosed(webSocket: WebSocket, code: Int, reason: String) { retry(webSocket) }
        })
    }

    private fun retry(old: WebSocket) {
        handler.postDelayed({ if (old === socket) connect() }, 5000)
    }

    private fun ring(from: String) {
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(this, "calls").setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle("Incoming call").setContentText("$from is calling you")
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setContentIntent(open)
            .setFullScreenIntent(open, true).setTimeoutAfter(45000).setAutoCancel(true).build()
        n.flags = n.flags or Notification.FLAG_INSISTENT
        nm.notify(2, n)
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        val s = socket; socket = null; s?.cancel()
        super.onDestroy()
    }
}
