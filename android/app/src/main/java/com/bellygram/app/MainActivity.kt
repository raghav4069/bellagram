package com.bellygram.app

import android.Manifest
import android.app.Activity
import android.app.PictureInPictureParams
import android.content.Intent
import android.content.Context
import android.content.BroadcastReceiver
import android.content.IntentFilter
import android.content.res.Configuration
import android.util.Rational
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.graphics.Canvas
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.LinearGradient
import android.graphics.Shader
import android.view.View
import android.view.Gravity
import android.widget.FrameLayout
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlin.math.PI
import kotlin.math.sin
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.CookieManager
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private var splashView: View? = null
    private val splashHandler = Handler(Looper.getMainLooper())
    private var splashShownAt = 0L
    private var pendingWebPermission: PermissionRequest? = null
    private val mediaPermissions = arrayOf(
        Manifest.permission.CAMERA,
        Manifest.permission.RECORD_AUDIO
    )
    private var fileCallback: android.webkit.ValueCallback<Array<android.net.Uri>>? = null
    private val callEndedReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            callActive = false
            videoCallActive = false
            callPeer = ""
            if (::webView.isInitialized) webView.post {
                webView.evaluateJavascript("window.bellygramHangupCall && window.bellygramHangupCall()", null)
            }
        }
    }
    @Volatile private var callActive = false
    @Volatile private var videoCallActive = false
    @Volatile private var callPeer = ""
    @Volatile private var callMedia = "audio"
    private var pendingIncomingCallJson: String? = null
    private var pendingIncomingAnswer = false
    private var pendingIncomingGroupCallJson: String? = null
    private var pendingIncomingGroupCallAnswer = false
    private val callToneHandler = Handler(Looper.getMainLooper())
    private var callToneGenerator: android.media.ToneGenerator? = null
    private var callToneRunnable: Runnable? = null
    private val appHost by lazy { getString(R.string.app_host) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        splashShownAt = System.currentTimeMillis()
        receiveIncomingCallIntent(intent)
        webView = WebView(this)
        val root = FrameLayout(this)
        root.setBackgroundColor(Color.rgb(3, 23, 12))
        webView.setBackgroundColor(Color.rgb(3, 23, 12))
        root.addView(webView, FrameLayout.LayoutParams(-1, -1))
        val splash = BellygramSplashView(this)
        splashView = splash
        root.addView(splash, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        playOriginalIntroSound()
        splashHandler.postDelayed({ hideSplash() }, 6500L)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.loadsImagesAutomatically = true
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)
        webView.settings.mediaPlaybackRequiresUserGesture = false
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = true
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) { hideSplash(); dispatchPendingIncomingCall() }
            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: android.webkit.WebResourceError) {
                if (!request.isForMainFrame) return
                hideSplash()
                val page = """
                    <!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
                    <meta name="theme-color" content="#061b10"><style>
                    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;
                    background:radial-gradient(circle at 50% 35%,#145b32,#061b10 70%);color:#effff3;font-family:Arial,sans-serif;text-align:center}
                    main{max-width:360px;padding:30px 24px;border:1px solid #8dffad44;border-radius:26px;background:#0b2b19cc;box-shadow:0 20px 60px #0008}
                    .mark{width:76px;height:76px;margin:0 auto 20px;border-radius:22px;background:linear-gradient(135deg,#b6ffc6,#22d36b,#087f46);
                    display:grid;place-items:center;color:#062c17;font-size:38px;font-weight:900}h1{font-size:23px;margin:0 0 10px}
                    p{color:#c4e8cf;line-height:1.6;font-size:14px}button{margin-top:12px;border:0;border-radius:14px;padding:14px 25px;
                    background:linear-gradient(120deg,#b6ffc6,#22d36b);color:#062c17;font-weight:800;font-size:15px}</style></head>
                    <body><main><div class="mark">B</div><h1>Can’t connect to Bellygram</h1>
                    <p>The Bellygram server is temporarily unavailable. Check your internet connection and try again.</p>
                    <a href="https://$appHost/"><button>Try again</button></a></main></body></html>
                """.trimIndent()
                view.loadDataWithBaseURL("https://$appHost/", page, "text/html", "UTF-8", null)
            }
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                return uri.scheme != "https" || uri.host != appHost
            }
        }
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView, cb: android.webkit.ValueCallback<Array<android.net.Uri>>, p: FileChooserParams): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = cb
                startActivityForResult(p.createIntent(), 43)
                return true
            }
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (request.origin.host != appHost) {
                        request.deny()
                        return@runOnUiThread
                    }
                    val requested = request.resources.filter {
                        it == PermissionRequest.RESOURCE_AUDIO_CAPTURE ||
                        it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
                    }.toTypedArray()
                    if (requested.isEmpty()) {
                        request.deny()
                        return@runOnUiThread
                    }
                    val missing = mediaPermissions.filter {
                        ContextCompat.checkSelfPermission(this@MainActivity, it) != PackageManager.PERMISSION_GRANTED
                    }
                    if (missing.isEmpty()) {
                        request.grant(requested)
                    } else {
                        pendingWebPermission = request
                        ActivityCompat.requestPermissions(this@MainActivity, missing.toTypedArray(), 41)
                    }
                }
            }
        }
        val callEndedFilter = IntentFilter(CallService.ACTION_CALL_ENDED)
        if (android.os.Build.VERSION.SDK_INT >= 33) registerReceiver(callEndedReceiver, callEndedFilter, Context.RECEIVER_NOT_EXPORTED)
        else registerReceiver(callEndedReceiver, callEndedFilter)
        webView.addJavascriptInterface(object {
            @android.webkit.JavascriptInterface fun startCallTone(): Boolean {
                return try {
                    runOnUiThread {
                        stopCallToneInternal()
                        val generator = android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 85)
                        callToneGenerator = generator
                        val pulse = object : Runnable {
                            override fun run() {
                                if (callToneGenerator !== generator) return
                                try { generator.startTone(android.media.ToneGenerator.TONE_SUP_RINGTONE, 1600) } catch (_: Exception) {}
                                callToneHandler.postDelayed(this, 4000L)
                            }
                        }
                        callToneRunnable = pulse
                        pulse.run()
                    }
                    true
                } catch (_: Exception) { false }
            }
            @android.webkit.JavascriptInterface fun stopCallTone() {
                runOnUiThread { stopCallToneInternal() }
            }
            @android.webkit.JavascriptInterface fun setSpeaker(on: Boolean) {
                val am = getSystemService(android.media.AudioManager::class.java)
                am.mode = android.media.AudioManager.MODE_IN_COMMUNICATION
                if (android.os.Build.VERSION.SDK_INT >= 31) {
                    val type = if (on) android.media.AudioDeviceInfo.TYPE_BUILTIN_SPEAKER else android.media.AudioDeviceInfo.TYPE_BUILTIN_EARPIECE
                    am.availableCommunicationDevices.firstOrNull { it.type == type }?.let { am.setCommunicationDevice(it) }
                } else am.isSpeakerphoneOn = on
            }
            @android.webkit.JavascriptInterface fun endCallAudio() {
                val am = getSystemService(android.media.AudioManager::class.java)
                if (android.os.Build.VERSION.SDK_INT >= 31) am.clearCommunicationDevice() else am.isSpeakerphoneOn = false
                am.mode = android.media.AudioManager.MODE_NORMAL
            }
            @android.webkit.JavascriptInterface fun muteIncomingCall() {
                val i = Intent(this@MainActivity, CallService::class.java).setAction(CallService.ACTION_MUTE_RING)
                startService(i)
            }
            @android.webkit.JavascriptInterface fun setCallUiActive(active: Boolean) {
                runOnUiThread { window.statusBarColor = if (active) Color.rgb(20, 145, 83) else Color.rgb(3, 23, 12) }
            }
            @android.webkit.JavascriptInterface fun setCallStatus(status: String) {
                val i = Intent(this@MainActivity, CallService::class.java).setAction(CallService.ACTION_CALL_STATE)
                    .putExtra("active", callActive).putExtra("video", videoCallActive)
                    .putExtra("peer", callPeer).putExtra("media", callMedia).putExtra("status", status)
                if (callActive) ContextCompat.startForegroundService(this@MainActivity, i)
            }
            @android.webkit.JavascriptInterface fun getActiveCallInfo(): String {
                return JSONObject().put("active", callActive).put("peer", callPeer).put("media", callMedia).put("status", if (callActive) "Call in progress" else "").toString()
            }
            @android.webkit.JavascriptInterface fun endActiveCall() {
                val peer = callPeer
                val media = callMedia
                callActive = false
                videoCallActive = false
                callPeer = ""
                val i = Intent(this@MainActivity, CallService::class.java).setAction(CallService.ACTION_END_CALL).putExtra("peer", peer).putExtra("media", media)
                startService(i)
            }
            @android.webkit.JavascriptInterface fun setGroupCallState(active: Boolean, groupId: String, groupName: String) {
                val i = Intent(this@MainActivity, CallService::class.java).setAction(CallService.ACTION_GROUP_CALL_STATE)
                    .putExtra("active", active).putExtra("group_id", groupId).putExtra("group_name", groupName)
                if (active) ContextCompat.startForegroundService(this@MainActivity, i) else startService(i)
            }
            @android.webkit.JavascriptInterface fun setCallState(active: Boolean, video: Boolean, peer: String) {
                callActive = active
                videoCallActive = active && video
                callPeer = if (active) peer else ""
                callMedia = if (video) "video" else "audio"
                val i = Intent(this@MainActivity, CallService::class.java)
                    .setAction(CallService.ACTION_CALL_STATE)
                    .putExtra("active", active)
                    .putExtra("video", video)
                    .putExtra("peer", callPeer)
                    .putExtra("media", callMedia)
                    .putExtra("status", if (active) "Calling…" else "")
                window.statusBarColor = if (active) Color.rgb(20, 145, 83) else Color.rgb(3, 23, 12)
                if (active) ContextCompat.startForegroundService(this@MainActivity, i)
                else startService(i)
            }
            @android.webkit.JavascriptInterface fun minimizeCall() {
                runOnUiThread {
                    if (videoCallActive && android.os.Build.VERSION.SDK_INT >= 26) {
                        enterCallPictureInPicture()
                    } else {
                        moveTaskToBack(true)
                    }
                }
            }
            @android.webkit.JavascriptInterface fun setToken(t: String) {
                getSharedPreferences("bg", MODE_PRIVATE).edit().putString("t", t).apply()
                val i = Intent(this@MainActivity, CallService::class.java)
                if (t.isEmpty()) stopService(i) else ContextCompat.startForegroundService(this@MainActivity, i)
            }
        }, "BellygramNative")
        if (android.os.Build.VERSION.SDK_INT >= 33) ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 42)
        if (android.os.Build.VERSION.SDK_INT >= 34 && !getSystemService(android.app.NotificationManager::class.java).canUseFullScreenIntent())
            startActivity(android.content.Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, android.net.Uri.parse("package:$packageName")))
        webView.setDownloadListener { url, _, disposition, mime, _ ->
            val r = android.app.DownloadManager.Request(android.net.Uri.parse(url))
                .setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            r.setDestinationInExternalPublicDir(android.os.Environment.DIRECTORY_DOWNLOADS, android.webkit.URLUtil.guessFileName(url, disposition, mime))
            if (android.os.Build.VERSION.SDK_INT >= 29) getSystemService(android.app.DownloadManager::class.java).enqueue(r)
        }
        webView.loadUrl("https://$appHost/")
    }

    private fun stopCallToneInternal() {
        callToneRunnable?.let { callToneHandler.removeCallbacks(it) }
        callToneRunnable = null
        callToneGenerator?.let { tone ->
            try { tone.stopTone() } catch (_: Exception) {}
            try { tone.release() } catch (_: Exception) {}
        }
        callToneGenerator = null
    }

    private fun enterCallPictureInPicture() {
        if (android.os.Build.VERSION.SDK_INT < 26 || !videoCallActive) return
        try {
            val builder = PictureInPictureParams.Builder().setAspectRatio(Rational(9, 16))
            if (android.os.Build.VERSION.SDK_INT >= 31) builder.setAutoEnterEnabled(true)
            setPictureInPictureParams(builder.build())
            enterPictureInPictureMode(builder.build())
        } catch (_: Exception) { moveTaskToBack(true) }
    }

    override fun onUserLeaveHint() {
        super.onUserLeaveHint()
        if (videoCallActive && android.os.Build.VERSION.SDK_INT >= 26) enterCallPictureInPicture()
    }

    override fun onPictureInPictureModeChanged(inPictureInPictureMode: Boolean, newConfig: Configuration) {
        super.onPictureInPictureModeChanged(inPictureInPictureMode, newConfig)
        if (::webView.isInitialized) webView.evaluateJavascript(
            "document.body.classList.toggle('native-pip', " + inPictureInPictureMode + ")",
            null
        )
    }

    private fun hideSplash() {
        val view = splashView ?: return
        val elapsed = System.currentTimeMillis() - splashShownAt
        val delay = (1700L - elapsed).coerceAtLeast(0L)
        splashHandler.postDelayed({
            view.animate().alpha(0f).setDuration(450L).withEndAction {
                (view.parent as? FrameLayout)?.removeView(view)
                splashView = null
            }.start()
        }, delay)
    }

    /** Plays the earlier cinematic three-note startup sound, selected by battery level. */
    private fun playOriginalIntroSound() {
        Thread {
            var track: AudioTrack? = null
            try {
                val battery = getSystemService(android.os.BatteryManager::class.java)
                    ?.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY)
                    ?.takeIf { it in 0..100 }
                    ?: run {
                        val status = registerReceiver(null, android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED))
                        val level = status?.getIntExtra(android.os.BatteryManager.EXTRA_LEVEL, -1) ?: -1
                        val scale = status?.getIntExtra(android.os.BatteryManager.EXTRA_SCALE, 100) ?: 100
                        if (level >= 0 && scale > 0) level * 100 / scale else 100
                    }

                val notes = when {
                    battery <= 50 -> doubleArrayOf(196.00, 261.63, 329.63)
                    battery <= 69 -> doubleArrayOf(293.66, 392.00, 587.33)
                    else -> doubleArrayOf(440.00, 587.33, 880.00)
                }
                val rate = 44100
                val duration = 1.45
                val pcm = ShortArray((rate * duration).toInt())
                val starts = doubleArrayOf(0.08, 0.30, 0.57)
                val lengths = doubleArrayOf(0.28, 0.34, 0.78)
                for (i in pcm.indices) {
                    val t = i.toDouble() / rate
                    var sample = 0.0
                    for (n in notes.indices) {
                        val local = t - starts[n]
                        if (local >= 0.0 && local <= lengths[n]) {
                            val attack = (local / 0.016).coerceIn(0.0, 1.0)
                            val decay = kotlin.math.exp(-local * if (n == 2) 3.1 else 5.0)
                            val fundamental = sin(2.0 * PI * notes[n] * local)
                            val harmonic = sin(2.0 * PI * notes[n] * 2.0 * local) * 0.16
                            sample += (fundamental + harmonic) * attack * decay * 0.17
                        }
                    }
                    val impactHz = if (battery <= 50) 58.0 else if (battery <= 69) 72.0 else 92.0
                    val impact = sin(2.0 * PI * impactHz * t) * kotlin.math.exp(-t * 8.5) * 0.16
                    pcm[i] = ((sample + impact).coerceIn(-0.88, 0.88) * 26000.0).toInt().toShort()
                }
                track = AudioTrack.Builder()
                    .setAudioAttributes(AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                    .setAudioFormat(AudioFormat.Builder().setSampleRate(rate)
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                    .setBufferSizeInBytes(pcm.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC).build()
                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep(1650L)
            } catch (_: Exception) {
            } finally {
                try { track?.stop() } catch (_: Exception) { }
                try { track?.release() } catch (_: Exception) { }
            }
        }.start()
    }

    private class BellygramSplashView(context: android.content.Context) : View(context) {
        private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        private val startedAt = android.os.SystemClock.uptimeMillis()
        private val mark = Path().apply {
            moveTo(25f, 24f); lineTo(73f, 24f)
            cubicTo(96f, 24f, 110f, 37f, 110f, 58f)
            cubicTo(110f, 70f, 105f, 79f, 96f, 85f)
            cubicTo(107f, 90f, 113f, 99f, 113f, 111f)
            lineTo(113f, 114f); lineTo(25f, 114f); close()
        }
        private val inner = Path().apply {
            moveTo(42f, 43f); lineTo(71f, 43f)
            cubicTo(80f, 43f, 85f, 48f, 85f, 56f)
            cubicTo(85f, 63f, 80f, 68f, 72f, 69f)
            lineTo(54f, 71f); lineTo(54f, 102f); lineTo(42f, 102f); close()
        }
        private val arrow = Path().apply {
            moveTo(38f, 70f); lineTo(94f, 48f); lineTo(74f, 100f)
            lineTo(62f, 82f); lineTo(50f, 91f); close()
        }
        private val orbit = Path().apply {
            moveTo(14f, 93f); cubicTo(32f, 113f, 93f, 111f, 115f, 76f)
        }
        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat(); val h = height.toFloat()
            if (w <= 0f || h <= 0f) return
            val elapsed = (android.os.SystemClock.uptimeMillis() - startedAt).toFloat()
            val wave = 0.5f + 0.5f * kotlin.math.sin(elapsed * 0.00075f)
            val pulse = 1f + 0.018f * kotlin.math.sin(elapsed * 0.0022f)
            paint.shader = LinearGradient(0f, 0f, w, h,
                intArrayOf(Color.rgb(3, 23, 12), Color.rgb(5, 43, 22), Color.rgb(2, 17, 10)),
                null, Shader.TileMode.CLAMP)
            canvas.drawRect(0f, 0f, w, h, paint); paint.shader = null
            val cx = w / 2f; val cy = h * 0.405f
            val side = (w * 0.49f).coerceAtMost(230f)
            val left = cx - side / 2f; val top = cy - side / 2f
            paint.shader = LinearGradient(left, top, left + side, top + side,
                intArrayOf(Color.argb(65, 182, 255, 198), Color.argb(95, 34, 211, 107),
                    Color.argb(55, 8, 127, 70)), null, Shader.TileMode.CLAMP)
            paint.setShadowLayer(48f, 0f, 0f, Color.rgb(34, 211, 107))
            canvas.drawCircle(cx, cy, side * (0.55f + wave * 0.035f), paint)
            paint.clearShadowLayer(); paint.shader = null
            canvas.save(); canvas.translate(cx, cy); canvas.scale(pulse, pulse); canvas.translate(-cx, -cy)
            canvas.save(); canvas.translate(left, top); canvas.scale(side / 128f, side / 128f)
            paint.color = Color.rgb(6, 27, 16)
            canvas.drawRoundRect(4f, 4f, 124f, 124f, 34f, 34f, paint)
            paint.shader = LinearGradient(25f, 24f, 112f, 112f,
                intArrayOf(Color.rgb(182, 255, 198), Color.rgb(34, 211, 107), Color.rgb(8, 127, 70)),
                null, Shader.TileMode.CLAMP)
            canvas.drawPath(mark, paint); paint.shader = null
            paint.color = Color.rgb(6, 44, 23); canvas.drawPath(inner, paint)
            paint.shader = LinearGradient(38f, 48f, 94f, 100f,
                intArrayOf(Color.WHITE, Color.rgb(217, 255, 227)), null, Shader.TileMode.CLAMP)
            canvas.drawPath(arrow, paint); paint.shader = null
            paint.style = Paint.Style.STROKE; paint.strokeWidth = 4f
            paint.strokeCap = Paint.Cap.ROUND; paint.color = Color.rgb(125, 255, 160)
            canvas.drawPath(orbit, paint); paint.style = Paint.Style.FILL
            paint.color = Color.rgb(166, 255, 186); canvas.drawCircle(100f, 23f, 5f, paint)
            canvas.restore(); canvas.restore()
            val sweepX = (w + 260f) * wave - 130f
            paint.shader = LinearGradient(sweepX - 90f, 0f, sweepX + 90f, h,
                intArrayOf(Color.TRANSPARENT, Color.argb(25, 190, 255, 205), Color.TRANSPARENT),
                null, Shader.TileMode.CLAMP)
            canvas.drawRect(0f, 0f, w, h, paint); paint.shader = null
            paint.typeface = Typeface.create("sans-serif-black", Typeface.BOLD)
            paint.textAlign = Paint.Align.CENTER; paint.textSize = (w * 0.09f).coerceAtMost(40f)
            paint.setShadowLayer(12f, 0f, 4f, Color.argb(190, 0, 0, 0))
            paint.shader = LinearGradient(cx - 190f, 0f, cx + 190f, 0f,
                intArrayOf(Color.rgb(182, 255, 198), Color.WHITE, Color.rgb(34, 211, 107)),
                null, Shader.TileMode.CLAMP)
            canvas.drawText("BELLYGRAM", cx, cy + side * 0.5f + 68f, paint)
            paint.shader = null; paint.clearShadowLayer()
            paint.typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            paint.textSize = 12f; paint.color = Color.argb(220, 220, 255, 229)
            canvas.drawText("CONNECT  •  SHARE  •  BELONG", cx, cy + side * 0.5f + 101f, paint)
            postInvalidateOnAnimation()
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 41) {
            val request = pendingWebPermission
            pendingWebPermission = null
            if (request != null && grantResults.isNotEmpty() && grantResults.all { it == PackageManager.PERMISSION_GRANTED }) {
                request.grant(request.resources.filter {
                    it == PermissionRequest.RESOURCE_AUDIO_CAPTURE ||
                    it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
                }.toTypedArray())
            } else {
                request?.deny()
                Toast.makeText(this, "Camera or microphone permission was not granted.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onActivityResult(code: Int, result: Int, data: android.content.Intent?) {
        super.onActivityResult(code, result, data)
        if (code == 43) {
            fileCallback?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data))
            fileCallback = null
        }
    }

    override fun onResume() { super.onResume(); visible = true; getSystemService(android.app.NotificationManager::class.java).apply { cancel(2); cancel(CallService.GROUP_CALL_NOTIFICATION_ID) } }
    override fun onPause() { visible = false; super.onPause() }
    companion object { @Volatile var visible = false }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        receiveIncomingCallIntent(intent)
    }

    private fun receiveIncomingCallIntent(intent: Intent?) {
        val raw = intent?.getStringExtra("incoming_call")
        val groupRaw = intent?.getStringExtra("incoming_group_call")
        if (raw == null && groupRaw == null) return
        if (raw != null) { pendingIncomingCallJson = raw; pendingIncomingAnswer = intent?.getBooleanExtra("answer_now", false) ?: false }
        if (groupRaw != null) { pendingIncomingGroupCallJson = groupRaw; pendingIncomingGroupCallAnswer = intent?.getBooleanExtra("answer_group_call", false) ?: false }
        if (android.os.Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
        else window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or android.view.WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        window.statusBarColor = Color.rgb(20, 145, 83)
        dispatchPendingIncomingCall()
    }

    private fun dispatchPendingIncomingCall() {
        if (!::webView.isInitialized) return
        val raw = pendingIncomingCallJson
        if (raw != null) {
            val answerNow = pendingIncomingAnswer; pendingIncomingCallJson = null; pendingIncomingAnswer = false
            webView.post { webView.evaluateJavascript("window.bellygramHandleNativeIncomingCall && window.bellygramHandleNativeIncomingCall(${JSONObject.quote(raw)}, $answerNow)", null) }
        }
        val groupRaw = pendingIncomingGroupCallJson
        if (groupRaw != null) {
            val answerNow = pendingIncomingGroupCallAnswer; pendingIncomingGroupCallJson = null; pendingIncomingGroupCallAnswer = false
            webView.post { webView.evaluateJavascript("window.bellygramHandleNativeGroupCallInvite && window.bellygramHandleNativeGroupCallInvite(${JSONObject.quote(groupRaw)}, $answerNow)", null) }
        }
    }

    override fun onBackPressed() {
        if (callActive) { if (videoCallActive && android.os.Build.VERSION.SDK_INT >= 26) enterCallPictureInPicture() else moveTaskToBack(true); return }
        if (!::webView.isInitialized) {
            super.onBackPressed()
            return
        }
        if (fileCallback != null) {
            fileCallback?.onReceiveValue(null)
            fileCallback = null
            return
        }
        webView.evaluateJavascript(
            "(function(){try{return window.bellygramHandleBack?window.bellygramHandleBack():false}catch(e){return false}})()"
        ) { handled ->
            if (handled != "true") {
                if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
            }
        }
    }

    override fun onDestroy() {
        stopCallToneInternal()
        try { unregisterReceiver(callEndedReceiver) } catch (_: Exception) {}
        if (callActive && callPeer.isNotEmpty()) {
            val end = Intent(this, CallService::class.java)
                .setAction(CallService.ACTION_END_CALL)
                .putExtra("peer", callPeer)
                .putExtra("media", callMedia)
            startService(end)
        }
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }
}
