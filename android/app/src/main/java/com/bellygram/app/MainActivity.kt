package com.bellygram.app

import android.Manifest
import android.app.Activity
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
    private val appHost by lazy { getString(R.string.app_host) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        splashShownAt = System.currentTimeMillis()
        webView = WebView(this)
        val root = FrameLayout(this)
        root.setBackgroundColor(Color.rgb(8, 10, 24))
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
            override fun onPageFinished(view: WebView, url: String) { hideSplash() }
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
        webView.addJavascriptInterface(object {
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
            @android.webkit.JavascriptInterface fun setToken(t: String) {
                getSharedPreferences("bg", MODE_PRIVATE).edit().putString("t", t).apply()
                val i = android.content.Intent(this@MainActivity, CallService::class.java)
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

    /** Plays a soft, original bubble-pop startup motif tuned to the current battery level. */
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

                // Same bubbly character, with a different pitch range for each battery band.
                val base = when {
                    battery <= 50 -> 420.0
                    battery <= 69 -> 560.0
                    else -> 720.0
                }
                val rate = 44100
                val duration = 1.35
                val pcm = ShortArray((rate * duration).toInt())
                val starts = doubleArrayOf(0.06, 0.28, 0.53)
                val ratios = doubleArrayOf(1.0, 1.27, 1.60)
                val lengths = doubleArrayOf(0.24, 0.29, 0.58)

                for (i in pcm.indices) {
                    val t = i.toDouble() / rate
                    var sample = 0.0
                    for (n in starts.indices) {
                        val local = t - starts[n]
                        if (local >= 0.0 && local <= lengths[n]) {
                            // A quick upward pitch bend gives each rounded note a liquid bubble quality.
                            val bend = 0.22
                            val sweep = local + bend * (1.0 - kotlin.math.exp(-local * 17.0)) / 17.0
                            val frequency = base * ratios[n]
                            val phase = 2.0 * PI * frequency * sweep
                            val attack = (local / 0.009).coerceIn(0.0, 1.0)
                            val envelope = kotlin.math.exp(-local * if (n == 2) 6.0 else 9.0)
                            val bubble = sin(phase) + 0.24 * sin(phase * 2.02) + 0.07 * sin(phase * 3.1)
                            // Tiny soft pop at the beginning, without a harsh click.
                            val pop = sin(2.0 * PI * frequency * 2.8 * local) *
                                kotlin.math.exp(-local * 75.0) * 0.12
                            sample += (bubble * attack * envelope * 0.19) + pop
                        }
                    }
                    pcm[i] = (sample.coerceIn(-0.82, 0.82) * 24500.0).toInt().toShort()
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
                Thread.sleep(1450L)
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
            moveTo(34f, 23f)
            lineTo(51f, 23f)
            lineTo(51f, 54f)
            cubicTo(57f, 46f, 65f, 42f, 76f, 42f)
            cubicTo(97f, 42f, 110f, 57f, 110f, 79f)
            cubicTo(110f, 101f, 96f, 117f, 75f, 117f)
            cubicTo(64f, 117f, 55f, 112f, 50f, 103f)
            lineTo(50f, 115f)
            lineTo(34f, 115f)
            close()
            moveTo(74f, 101f)
            cubicTo(86f, 101f, 94f, 92f, 94f, 79f)
            cubicTo(94f, 66f, 86f, 57f, 74f, 57f)
            cubicTo(61f, 57f, 53f, 66f, 53f, 79f)
            cubicTo(53f, 92f, 62f, 101f, 74f, 101f)
            close()
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat()
            val h = height.toFloat()
            if (w <= 0f || h <= 0f) return
            val elapsed = (android.os.SystemClock.uptimeMillis() - startedAt).toFloat()
            val pulse = 0.5f + 0.5f * kotlin.math.sin(elapsed * 0.0018f)
            canvas.drawColor(Color.rgb(7, 9, 22))
            paint.shader = LinearGradient(0f, 0f, w, h,
                intArrayOf(Color.rgb(17, 20, 48), Color.rgb(6, 8, 20), Color.rgb(27, 9, 35)),
                null, Shader.TileMode.CLAMP)
            canvas.drawRect(0f, 0f, w, h, paint)
            paint.shader = null

            val cx = w / 2f
            val cy = h * 0.405f
            val side = (w * 0.49f).coerceAtMost(230f)
            val left = cx - side / 2f
            val top = cy - side / 2f
            val scale = side / 128f
            val corner = side * 0.265f

            // Ambient coloured halo and a gently moving light sweep.
            paint.color = Color.argb((30 + pulse * 24).toInt(), 111, 104, 255)
            paint.setShadowLayer(48f, 0f, 0f, Color.rgb(115, 79, 255))
            canvas.drawRoundRect(left - 9f, top - 9f, left + side + 9f, top + side + 9f, corner, corner, paint)
            paint.clearShadowLayer()

            // Original Bellygram rounded-square mark, with extruded 3D depth.
            canvas.save()
            canvas.translate(left, top)
            canvas.scale(scale, scale)
            val back = RectF(4f, 4f, 124f, 124f)
            for (depth in 12 downTo 1) {
                paint.shader = null
                paint.color = Color.rgb(39 + depth, 19 + depth, 54 + depth * 2)
                canvas.drawRoundRect(back.left + depth * 0.65f, back.top + depth * 0.85f,
                    back.right + depth * 0.65f, back.bottom + depth * 0.85f, 34f, 34f, paint)
            }
            paint.shader = LinearGradient(4f, 4f, 124f, 124f,
                intArrayOf(Color.rgb(255, 138, 91), Color.rgb(217, 70, 131), Color.rgb(82, 103, 216)),
                null, Shader.TileMode.CLAMP)
            canvas.drawRoundRect(back, 34f, 34f, paint)
            paint.shader = null

            // Bevel highlight around the original tile silhouette.
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 2.2f
            paint.color = Color.argb(170, 255, 255, 255)
            canvas.drawRoundRect(5f, 5f, 123f, 123f, 33f, 33f, paint)
            paint.style = Paint.Style.FILL

            // Raised white Bellygram 'b' glyph, retaining the exact original silhouette.
            for (depth in 10 downTo 1) {
                paint.shader = null
                paint.color = Color.rgb(66 + depth * 2, 30 + depth, 77 + depth * 2)
                canvas.save()
                canvas.translate(depth * 0.75f, depth * 0.85f)
                canvas.drawPath(mark, paint)
                canvas.restore()
            }
            paint.shader = LinearGradient(35f, 23f, 93f, 117f,
                intArrayOf(Color.WHITE, Color.rgb(245, 241, 255), Color.rgb(211, 220, 255)),
                null, Shader.TileMode.CLAMP)
            canvas.drawPath(mark, paint)
            paint.shader = null
            paint.color = Color.WHITE
            canvas.drawCircle(91f, 27f, 7f, paint)
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 1.1f
            paint.color = Color.argb(150, 255, 255, 255)
            canvas.drawCircle(91f, 27f, 7f, paint)
            paint.style = Paint.Style.FILL
            canvas.restore()

            // Brand name beneath the original emblem.
            paint.typeface = Typeface.create("sans-serif-black", Typeface.BOLD)
            paint.textAlign = Paint.Align.CENTER
            paint.textSize = (w * 0.09f).coerceAtMost(40f)
            paint.setShadowLayer(12f, 0f, 4f, Color.argb(190, 0, 0, 0))
            paint.shader = LinearGradient(cx - 190f, 0f, cx + 190f, 0f,
                intArrayOf(Color.rgb(255, 160, 119), Color.WHITE, Color.rgb(163, 176, 255)),
                null, Shader.TileMode.CLAMP)
            canvas.drawText("BELLYGRAM", cx, cy + side * 0.5f + 68f, paint)
            paint.shader = null
            paint.clearShadowLayer()
            paint.typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            paint.textSize = 12f
            paint.color = Color.argb(205, 220, 225, 250)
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

    override fun onResume() { super.onResume(); visible = true; getSystemService(android.app.NotificationManager::class.java).cancel(2) }
    override fun onPause() { visible = false; super.onPause() }
    companion object { @Volatile var visible = false }

    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }
}
