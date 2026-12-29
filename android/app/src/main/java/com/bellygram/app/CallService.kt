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

/** Keeps call signalling alive and exposes an ongoing call notification while the app is minimised. */
class CallService : Service() {
    companion object {
        const val ACTION_CALL_STATE = "com.bellygram.app.CALL_STATE"
        const val ACTION_END_CALL = "com.bellygram.app.END_CALL"
        const val ACTION_CALL_ENDED = "com.bellygram.app.CALL_ENDED"
        const val ACTION_DECLINE_INCOMING = "com.bellygram.app.DECLINE_INCOMING"
        const val ACTION_DECLINE_GROUP_CALL = "com.bellygram.app.DECLINE_GROUP_CALL"
        const val ACTION_GROUP_CALL_STATE = "com.bellygram.app.GROUP_CALL_STATE"
        const val GROUP_CALL_NOTIFICATION_ID = 20
        const val ACTION_MUTE_RING = "com.bellygram.app.MUTE_RING"
    }

    private val client = OkHttpClient.Builder().pingInterval(30, TimeUnit.SECONDS).build()
    private val handler = Handler(Looper.getMainLooper())
    private var socket: WebSocket? = null
    private val nm by lazy { getSystemService(NotificationManager::class.java) }
    private var activePeer = ""
    private var activeMedia = "audio"
    private var activeCall = false
    private var incomingPeer = ""
    private var incomingMedia = "audio"
    private var incomingOfferJson = ""
    private var incomingGroupId = ""
    private var incomingGroupName = ""
    private var activeGroupId = ""
    private var activeGroupName = ""
    private var activeStatus = "Calling…"
    private var socialNotificationId = 100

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
            val groupCalls = NotificationChannel("group_calls", "Group calls", NotificationManager.IMPORTANCE_HIGH)
            groupCalls.setSound(null, null)
            groupCalls.enableVibration(true)
            nm.createNotificationChannel(groupCalls)
            nm.createNotificationChannel(NotificationChannel("active_call", "Active call", NotificationManager.IMPORTANCE_LOW))
            val social = NotificationChannel("social", "Bellygram notifications", NotificationManager.IMPORTANCE_DEFAULT)
            social.description = "Messages, stories and posts from people you follow"
            social.enableVibration(true)
            nm.createNotificationChannel(social)
        }
        startForeground(1, NotificationCompat.Builder(this, "bg").setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle("Bellygram is ready for calls").setOngoing(true).build())
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_CALL_STATE -> {
                activeCall = intent.getBooleanExtra("active", false)
                activePeer = intent.getStringExtra("peer") ?: ""
                activeMedia = intent.getStringExtra("media") ?: "audio"
                activeStatus = intent.getStringExtra("status") ?: "Calling…"
                if (activeCall) {
                    if (socket == null) connect()
                    showActiveCall()
                } else {
                    nm.cancel(3)
                    activePeer = ""
                }
            }
            ACTION_DECLINE_INCOMING -> {
                if (incomingPeer.isNotEmpty()) socket?.send(JSONObject().put("type", "call").put("action", "reject")
                    .put("to", incomingPeer).put("media", incomingMedia).toString())
                incomingPeer = ""
                incomingMedia = "audio"
                incomingOfferJson = ""
                nm.cancel(2)
            }
            ACTION_MUTE_RING -> nm.cancel(2)
            ACTION_GROUP_CALL_STATE -> {
                val active = intent.getBooleanExtra("active", false)
                val id = intent.getStringExtra("group_id") ?: ""
                activeGroupId = if (active) id else if (activeGroupId == id) "" else activeGroupId
                activeGroupName = if (active) (intent.getStringExtra("group_name") ?: "Group call") else if (activeGroupId.isEmpty()) "" else activeGroupName
                if (active) { nm.cancel(GROUP_CALL_NOTIFICATION_ID); incomingGroupId = ""; incomingGroupName = "" }
            }
            ACTION_DECLINE_GROUP_CALL -> {
                val id = intent.getStringExtra("group_id") ?: incomingGroupId
                if (id.isNotEmpty()) socket?.send(JSONObject().put("type", "group-call").put("action", "decline").put("groupId", id).toString())
                if (incomingGroupId == id) { incomingGroupId = ""; incomingGroupName = "" }
                nm.cancel(GROUP_CALL_NOTIFICATION_ID)
            }
            ACTION_END_CALL -> {
                val peer = intent.getStringExtra("peer") ?: activePeer
                val media = intent.getStringExtra("media") ?: activeMedia
                if (peer.isNotEmpty()) {
                    socket?.send(JSONObject().put("type", "call").put("action", "end")
                        .put("to", peer).put("media", media).toString())
                }
                activeCall = false
                activePeer = ""
                nm.cancel(3)
                sendBroadcast(Intent(ACTION_CALL_ENDED).setPackage(packageName))
                if (socket == null) connect()
            }
            else -> connect()
        }
        return START_STICKY
    }

    private fun connect() {
        val token = getSharedPreferences("bg", MODE_PRIVATE).getString("t", "") ?: ""
        if (token.isEmpty()) { stopSelf(); return }
        socket?.cancel()
        socket = client.newWebSocket(Request.Builder().url("wss://" + getString(R.string.app_host) + "/ws").build(), object : WebSocketListener() {
            override fun onOpen(webSocket: WebSocket, response: Response) { webSocket.send(token) }
            override fun onMessage(webSocket: WebSocket, text: String) {
                val m = try { JSONObject(text) } catch (e: Exception) { return }
                if (m.optString("type") == "notification") {
                    if (m.optString("kind") != "group_call") showSocialNotification(m)
                    return
                }
                if (m.optString("type") == "group-call") {
                    when (m.optString("action")) {
                        "invite" -> if (!MainActivity.visible && !activeCall && activeGroupId.isEmpty()) ringGroupCall(m)
                        "ended" -> if (m.optString("groupId") == incomingGroupId) { incomingGroupId = ""; incomingGroupName = ""; nm.cancel(GROUP_CALL_NOTIFICATION_ID) }
                    }
                    return
                }
                when (m.optString("action")) {
                    "offer" -> if (!MainActivity.visible && !activeCall) { incomingPeer = m.optString("from"); incomingMedia = m.optString("media", "audio"); incomingOfferJson = m.toString(); ring(incomingPeer, incomingMedia, incomingOfferJson) }
                    "end", "reject", "handled" -> { nm.cancel(2); if (m.optString("from") == incomingPeer) { incomingPeer = ""; incomingMedia = "audio"; incomingOfferJson = "" }; if (m.optString("from") == activePeer) { activeCall = false; activePeer = ""; nm.cancel(3); sendBroadcast(Intent(ACTION_CALL_ENDED).setPackage(packageName)) } }
                }
            }
            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) { retry(webSocket) }
            override fun onClosed(webSocket: WebSocket, code: Int, reason: String) { retry(webSocket) }
        })
    }

    private fun showSocialNotification(data: JSONObject) {
        val kind = data.optString("kind", "activity")
        val from = data.optString("from", "Someone")
        val preview = data.optString("preview", "")
        val title = when (kind) {
            "message" -> "Message from $from"
            "story" -> "$from added a story"
            "post" -> "$from shared a post"
            else -> "$from · Bellygram"
        }
        val body = if (kind == "message" && preview.isNotBlank()) preview else preview.ifBlank {
            when (kind) { "story" -> "View their new story"; "post" -> "See their latest post"; else -> "You have a new update" }
        }
        val open = PendingIntent.getActivity(this, socialNotificationId,
            Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(this, "social")
            .setSmallIcon(android.R.drawable.sym_action_chat)
            .setContentTitle(title).setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setContentIntent(open).setAutoCancel(true).build()
        nm.notify(socialNotificationId++, n)
        if (socialNotificationId > 50000) socialNotificationId = 100
    }

    private fun retry(old: WebSocket) {
        handler.postDelayed({ if (old === socket) connect() }, 5000)
    }

    fun updateActiveStatus(status: String) { activeStatus = status; if (activeCall) showActiveCall() }

    private fun showActiveCall() {
        if (!activeCall || activePeer.isEmpty()) return
        val open = PendingIntent.getActivity(this, 4, Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val end = PendingIntent.getService(this, 5, Intent(this, CallService::class.java)
            .setAction(ACTION_END_CALL).putExtra("peer", activePeer).putExtra("media", activeMedia),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val notification = NotificationCompat.Builder(this, "active_call")
            .setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle((if (activeMedia == "video") "Video call with " else "Voice call with ") + activePeer)
            .setContentText(activeStatus)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "End call", end)
            .build()
        nm.notify(3, notification)
    }

    private fun ringGroupCall(data: JSONObject) {
        val groupId = data.optString("groupId")
        if (groupId.isBlank()) return
        val groupName = data.optString("groupName", "Group call")
        val from = data.optString("from", "A group member")
        incomingGroupId = groupId
        incomingGroupName = groupName
        val raw = data.toString()
        val openIntent = Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("incoming_group_call", raw)
        val open = PendingIntent.getActivity(this, 21, openIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val answerIntent = Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("incoming_group_call", raw).putExtra("answer_group_call", true)
        val answer = PendingIntent.getActivity(this, 22, answerIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val decline = PendingIntent.getService(this, 23, Intent(this, CallService::class.java).setAction(ACTION_DECLINE_GROUP_CALL).putExtra("group_id", groupId), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(this, "group_calls").setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle(groupName).setContentText("Voice call from $from").setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_MAX).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(open).setFullScreenIntent(open, true).setTimeoutAfter(300000).setAutoCancel(true)
            .addAction(android.R.drawable.sym_action_call, "Answer", answer)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Decline", decline).build()
        nm.notify(GROUP_CALL_NOTIFICATION_ID, n)
    }

    private fun ring(from: String, media: String, offerJson: String) {
        val openIntent = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("incoming_call", offerJson)
        val open = PendingIntent.getActivity(this, 0, openIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val answerIntent = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("incoming_call", offerJson).putExtra("answer_now", true)
        val answer = PendingIntent.getActivity(this, 13, answerIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val decline = PendingIntent.getService(this, 11, Intent(this, CallService::class.java)
            .setAction(ACTION_DECLINE_INCOMING), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(this, "calls").setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle(from)
            .setContentText("Incoming " + if (media == "video") "video call" else "voice call")
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setContentIntent(open)
            .setFullScreenIntent(open, true).setTimeoutAfter(300000).setAutoCancel(true)
            .addAction(android.R.drawable.sym_action_call, "Answer", answer)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Decline", decline).build()
        n.flags = n.flags or Notification.FLAG_INSISTENT
        nm.notify(2, n)
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        val s = socket; socket = null; s?.cancel()
        super.onDestroy()
    }
}
