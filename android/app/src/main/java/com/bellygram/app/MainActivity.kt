package com.bellygram.app

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.graphics.Canvas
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

    /** Original cinematic synth intro: low impact, rising sweep and bright logo reveal. */
    private fun playOriginalIntroSound() {
        Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 44100
                val duration = 1.85
                val count = (sampleRate * duration).toInt()
                val pcm = ShortArray(count)
                for (i in 0 until count) {
                    val t = i.toDouble() / sampleRate
                    val p = t / duration
                    val hitEnv = if (t < 0.025) t / 0.025 else kotlin.math.exp(-(t - 0.025) * 3.8)
                    val bassFreq = 48.0 - 13.0 * (t / 0.42).coerceIn(0.0, 1.0)
                    val bass = sin(2.0 * PI * bassFreq * t) * hitEnv * 0.72
                    val sweepEnv = (p / 0.22).coerceIn(0.0, 1.0) * ((1.0 - p) / 0.35).coerceIn(0.0, 1.0)
                    val sweepFreq = 170.0 + 1050.0 * p * p
                    val sweep = (sin(2.0 * PI * sweepFreq * t) * 0.20 +
                        sin(2.0 * PI * sweepFreq * 1.503 * t) * 0.10) * sweepEnv
                    val revealEnv = if (t < 0.52) 0.0 else kotlin.math.exp(-(t - 0.52) * 2.6)
                    val reveal = (sin(2.0 * PI * 660.0 * t) * 0.13 +
                        sin(2.0 * PI * 990.0 * t) * 0.08 +
                        sin(2.0 * PI * 1320.0 * t) * 0.045) * revealEnv
                    val tail = (1.0 - p).coerceIn(0.0, 1.0)
                    val sample = (bass + sweep + reveal) * tail
                    pcm[i] = (sample.coerceIn(-0.95, 0.95) * 24500.0).toInt().toShort()
                }
                track = AudioTrack.Builder()
                    .setAudioAttributes(AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                    .setAudioFormat(AudioFormat.Builder().setSampleRate(sampleRate)
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                    .setBufferSizeInBytes(pcm.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC).build()
                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep(2050L)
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

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat()
            val h = height.toFloat()
            if (w <= 0f || h <= 0f) return
            val elapsed = (android.os.SystemClock.uptimeMillis() - startedAt).toFloat()
            val pulse = 0.5f + 0.5f * kotlin.math.sin(elapsed * 0.0016f)
            canvas.drawColor(Color.rgb(5, 7, 18))

            paint.shader = LinearGradient(0f, 0f, w, h,
                intArrayOf(Color.rgb(23, 27, 68), Color.rgb(5, 8, 22), Color.rgb(35, 9, 48)),
                null, Shader.TileMode.CLAMP)
            canvas.drawRect(0f, 0f, w, h, paint)
            paint.shader = null

            val cx = w / 2f
            val cy = h * 0.405f
            val radius = (w * 0.205f).coerceAtMost(98f)

            // Soft cinematic halo behind the emblem.
            paint.color = Color.argb((28 + pulse * 24).toInt(), 94, 113, 255)
            paint.setShadowLayer(58f, 0f, 0f, Color.rgb(82, 89, 255))
            canvas.drawCircle(cx, cy, radius * 1.48f, paint)
            paint.clearShadowLayer()

            // Fine orbital rings give the emblem depth without clutter.
            canvas.save()
            canvas.rotate(-18f + pulse * 5f, cx, cy)
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 2.2f
            paint.color = Color.argb(145, 115, 157, 255)
            canvas.drawOval(cx - radius * 1.43f, cy - radius * 0.48f,
                cx + radius * 1.43f, cy + radius * 0.48f, paint)
            paint.color = Color.argb(100, 255, 104, 181)
            paint.strokeWidth = 1.2f
            canvas.drawOval(cx - radius * 1.28f, cy - radius * 0.39f,
                cx + radius * 1.28f, cy + radius * 0.39f, paint)
            canvas.restore()
            paint.style = Paint.Style.FILL

            // Glossy medallion.
            paint.shader = LinearGradient(cx - radius, cy - radius, cx + radius, cy + radius,
                intArrayOf(Color.rgb(255, 104, 177), Color.rgb(133, 83, 231), Color.rgb(47, 126, 255)),
                null, Shader.TileMode.CLAMP)
            canvas.drawCircle(cx, cy, radius, paint)
            paint.shader = null
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 4f
            paint.shader = LinearGradient(cx - radius, cy - radius, cx + radius, cy + radius,
                Color.rgb(255, 255, 255), Color.rgb(117, 184, 255), Shader.TileMode.CLAMP)
            canvas.drawCircle(cx, cy, radius - 3f, paint)
            paint.shader = null
            paint.style = Paint.Style.FILL

            // A subtle X-axis turn makes the badge feel like a rotating 3D object.
            val turnScale = 0.90f + 0.10f * kotlin.math.abs(kotlin.math.cos(elapsed * 0.0011f))
            canvas.save()
            canvas.scale(turnScale, 1f, cx, cy)
            paint.typeface = Typeface.create("sans-serif-black", Typeface.BOLD)
            paint.textAlign = Paint.Align.CENTER
            paint.textSize = radius * 1.28f

            // Extruded dark-metal sides.
            for (depth in 15 downTo 1) {
                paint.color = Color.rgb(17 + depth, 20 + depth, 54 + depth * 3)
                canvas.drawText("B", cx + depth * 1.45f, cy + radius * 0.43f + depth * 1.45f, paint)
            }
            // Metallic front face with a bright bevel.
            paint.shader = LinearGradient(cx, cy - radius * 0.55f, cx, cy + radius * 0.55f,
                intArrayOf(Color.WHITE, Color.rgb(221, 235, 255), Color.rgb(119, 177, 255)),
                null, Shader.TileMode.CLAMP)
            canvas.drawText("B", cx, cy + radius * 0.43f, paint)
            paint.shader = null
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 1.4f
            paint.color = Color.argb(210, 255, 255, 255)
            canvas.drawText("B", cx, cy + radius * 0.43f, paint)
            paint.style = Paint.Style.FILL
            canvas.restore()

            // Studio wordmark with a metallic gradient and a restrained shadow.
            paint.typeface = Typeface.create("sans-serif-black", Typeface.BOLD)
            paint.textAlign = Paint.Align.CENTER
            paint.textSize = (w * 0.087f).coerceAtMost(39f)
            paint.setShadowLayer(10f, 0f, 4f, Color.argb(180, 0, 0, 0))
            paint.color = Color.WHITE
            canvas.drawText("BELLYGRAM", cx + 1.5f, cy + radius + 67f, paint)
            paint.clearShadowLayer()
            paint.shader = LinearGradient(cx - 190f, 0f, cx + 190f, 0f,
                intArrayOf(Color.rgb(255, 153, 203), Color.WHITE, Color.rgb(143, 185, 255)),
                null, Shader.TileMode.CLAMP)
            canvas.drawText("BELLYGRAM", cx, cy + radius + 64f, paint)
            paint.shader = null

            paint.typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            paint.textSize = 12f
            paint.color = Color.argb(205, 218, 226, 255)
            canvas.drawText("CONNECT  •  SHARE  •  BELONG", cx, cy + radius + 99f, paint)

            // Small light sweep under the studio name.
            paint.shader = LinearGradient(cx - radius * 1.05f, 0f, cx + radius * 1.05f, 0f,
                intArrayOf(Color.TRANSPARENT, Color.rgb(116, 164, 255), Color.TRANSPARENT),
                null, Shader.TileMode.CLAMP)
            canvas.drawRect(cx - radius * 1.05f, cy + radius + 115f,
                cx + radius * 1.05f, cy + radius + 117f, paint)
            paint.shader = null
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
