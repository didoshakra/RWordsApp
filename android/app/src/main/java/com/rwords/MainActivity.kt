package com.rwords

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "RWords"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    if (savedInstanceState == null) intent = shareToLink(intent)
    super.onCreate(savedInstanceState)
  }

  override fun onNewIntent(intent: Intent) {
    val converted = shareToLink(intent)
    setIntent(converted)
    super.onNewIntent(converted)
  }

  // «Поділитися» -> посилання rwords://share, яке React Native читає через Linking
  private fun shareToLink(source: Intent): Intent {
    if (source.action != Intent.ACTION_SEND) return source
    val text = source.getStringExtra(Intent.EXTRA_TEXT) ?: return source
    return Intent(source).apply {
      action = Intent.ACTION_VIEW
      data = Uri.parse("rwords://share?text=" + Uri.encode(text))
    }
  }
}