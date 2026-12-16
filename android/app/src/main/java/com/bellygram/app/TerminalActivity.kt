package com.bellygram.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.*
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class TerminalActivity : Activity() {
    private lateinit var output: TextView
    private lateinit var input: EditText
    private lateinit var scroll: ScrollView
    private var imported: File? = null
    private var fullscreen = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply { orientation=LinearLayout.VERTICAL; setPadding(14,14,14,10); setBackgroundColor(0xFF080D14.toInt()) }
        val title = TextView(this).apply { text="BELLYGRAM / TERMINAL"; textSize=18f; setTextColor(0xFF74E6B0.toInt()); setPadding(4,8,4,12) }
        root.addView(title)
        val actions = LinearLayout(this).apply { orientation=LinearLayout.HORIZONTAL }
        button(actions,"START") { serverAction("start") }; button(actions,"STOP") { serverAction("stop") }; button(actions,"RESTART") { serverAction("restart") }
        root.addView(actions)
        val files = LinearLayout(this).apply { orientation=LinearLayout.HORIZONTAL }
        button(files,"IMPORT TELEGRAM FILE") { chooseFile() }
        button(files,"FULLSCREEN") { fullscreen=!fullscreen; title.visibility=if(fullscreen) View.GONE else View.VISIBLE; actions.visibility=if(fullscreen) View.GONE else View.VISIBLE; files.visibility=if(fullscreen) View.GONE else View.VISIBLE; window.decorView.systemUiVisibility=if(fullscreen) 5894 else 0 }
        root.addView(files)
        scroll=ScrollView(this).apply { setBackgroundColor(0xFF020508.toInt()); setPadding(10,10,10,10) }
        output=TextView(this).apply { textSize=13f; typeface=android.graphics.Typeface.MONOSPACE; setTextColor(0xFFB8F4D4.toInt()) }
        scroll.addView(output); root.addView(scroll,LinearLayout.LayoutParams(-1,0,1f))
        val row=LinearLayout(this).apply { orientation=LinearLayout.HORIZONTAL; gravity=Gravity.CENTER_VERTICAL }
        input=EditText(this).apply { hint="Type help"; setTextColor(-1); setHintTextColor(0xFF718398.toInt()); setSingleLine(true) }
        row.addView(input,LinearLayout.LayoutParams(0,52,1f)); button(row,"RUN") { runCommand() }; root.addView(row)
        setContentView(root)
        val projectDir = File(filesDir, "bellygram-project")
        if (!projectDir.exists()) {
            try { copyAssetFolder("bellygram-project", projectDir); log("Bundled Bellygram project extracted to " + projectDir.absolutePath) }
            catch (e: Exception) { log("PROJECT EXTRACTION ERROR: " + e.message) }
        }
        log("BELLYGRAM MOBILE TERMINAL"); log("Android ${android.os.Build.VERSION.RELEASE}")
        log("Workspace: ${filesDir.absolutePath}"); log("Backend runtime: NOT INSTALLED"); log("Type help.")
    }

    private fun copyAssetFolder(assetPath: String, destination: File) {
        destination.mkdirs()
        val names = assets.list(assetPath) ?: emptyArray()
        for (name in names) {
            val childAsset = "$assetPath/$name"
            val childFile = File(destination, name)
            try {
                assets.open(childAsset).use { source ->
                    childFile.parentFile?.mkdirs()
                    childFile.outputStream().use { target -> source.copyTo(target) }
                }
            } catch (_: java.io.IOException) { copyAssetFolder(childAsset, childFile) }
        }
    }

    private fun button(parent: LinearLayout, label: String, click: () -> Unit) {
        val b=Button(this).apply { text=label; textSize=10f; isAllCaps=false; setTextColor(-1); setOnClickListener { click() } }
        parent.addView(b,LinearLayout.LayoutParams(0,48,1f).apply { setMargins(3,2,3,5) })
    }
    private fun log(s:String) { val t=SimpleDateFormat("HH:mm:ss",Locale.getDefault()).format(Date()); output.append("[$t] $s\n"); scroll.post { scroll.fullScroll(View.FOCUS_DOWN) } }
    private fun serverAction(action:String) {
        log("server $action")
        log("NOT RUN: Node.js/PostgreSQL backend runtime is not included in this APK.")
        Toast.makeText(this,"Backend runtime not installed",Toast.LENGTH_SHORT).show()
    }
    private fun chooseFile() {
        startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).apply { addCategory(Intent.CATEGORY_OPENABLE); type="*/*" },701)
    }
    @Deprecated("Document picker compatibility")
    override fun onActivityResult(requestCode:Int,resultCode:Int,data:Intent?) {
        super.onActivityResult(requestCode,resultCode,data)
        if(requestCode!=701 || resultCode!=RESULT_OK) return
        val uri:Uri=data?.data ?: return
        try {
            val name=contentResolver.query(uri,arrayOf(android.provider.OpenableColumns.DISPLAY_NAME),null,null,null)?.use { if(it.moveToFirst()) it.getString(0) else null } ?: "telegram-file"
            val dir=File(filesDir,"telegram-imports").apply { mkdirs() }
            val safe=name.replace(Regex("[^A-Za-z0-9._-]"),"_").take(100)
            val dest=File(dir,safe)
            contentResolver.openInputStream(uri).use { src -> requireNotNull(src).use { input -> dest.outputStream().use { input.copyTo(it) } } }
            imported=dest
            log("Imported ${dest.name} (${dest.length()} bytes)")
            log("Saved: ${dest.absolutePath}")
            log("Copied into app storage only; not executed or uploaded.")
            Toast.makeText(this,"File imported",Toast.LENGTH_SHORT).show()
        } catch(e:Exception) { log("IMPORT ERROR: ${e.message}") }
    }
    private fun runCommand() {
        val cmd=input.text.toString().trim().lowercase(Locale.ROOT); input.setText(""); if(cmd.isEmpty()) return
        log("> $cmd")
        when(cmd) {
            "help" -> log("Commands: help, status, pwd, ls, project, imported, clear. Use buttons for server controls and file import.")
            "status","server status" -> log("Server unavailable: Android backend runtime not installed.")
            "pwd" -> log(filesDir.absolutePath)
            "project" -> { val dir = File(filesDir, "bellygram-project"); log(dir.absolutePath); dir.walkTopDown().filter { it.isFile }.forEach { log(it.relativeTo(dir).path) } }
            "ls" -> { val fs=File(filesDir,"bellygram-project").listFiles().orEmpty(); if(fs.isEmpty()) log("(project folder empty)") else fs.forEach { log((if(it.isDirectory) "[DIR] " else "") + it.name) } }
            "imported" -> log(imported?.takeIf { it.exists() }?.absolutePath ?: "No file imported in this session.")
            "clear" -> output.text=""
            else -> log("Command not allowed. This is an app-scoped terminal, not a root shell.")
        }
    }
}
