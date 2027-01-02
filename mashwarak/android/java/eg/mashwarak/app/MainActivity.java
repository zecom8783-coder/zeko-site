package eg.mashwarak.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

  private static final String START_URL = "https://zeko-apps.onrender.com/mashwarak/";
  private static final String HOST_PREFIX = "https://zeko-apps.onrender.com/mashwarak";
  private static final int REQ_LOCATION = 42;
  private static final int REQ_FILE = 43;

  private WebView web;
  private GeolocationPermissions.Callback geoCallback;
  private String geoOrigin;
  private ValueCallback<Uri[]> fileCallback;

  @SuppressLint("SetJavaScriptEnabled")
  @Override
  protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    getWindow().setStatusBarColor(Color.parseColor("#08121f"));
    getWindow().setNavigationBarColor(Color.parseColor("#08121f"));

    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#08121f"));

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setGeolocationEnabled(true);
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
    s.setSupportZoom(false);
    s.setBuiltInZoomControls(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setCacheMode(WebSettings.LOAD_DEFAULT);
    s.setUserAgentString(s.getUserAgentString() + " MashwarakApp/2.11.0");

    CookieManager.getInstance().setAcceptCookie(true);
    if (Build.VERSION.SDK_INT >= 21) CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url == null) return false;
        if (url.startsWith(HOST_PREFIX) || url.startsWith("about:") || url.startsWith("data:")) return false;
        try {
          startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception e) {
        }
        return true;
      }

      @Override
      public void onReceivedError(WebView v, int code, String desc, String failingUrl) {
        if (failingUrl != null && failingUrl.startsWith("http")) {
          v.loadDataWithBaseURL(null, offlinePage(), "text/html", "UTF-8", null);
        }
      }
    });

    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
        if (hasLocation()) {
          cb.invoke(origin, true, false);
        } else {
          geoCallback = cb;
          geoOrigin = origin;
          askLocation();
        }
      }

      @Override
      public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
        if (fileCallback != null) { fileCallback.onReceiveValue(null); }
        fileCallback = cb;
        try {
          Intent i = new Intent(Intent.ACTION_GET_CONTENT);
          i.addCategory(Intent.CATEGORY_OPENABLE);
          i.setType("*/*");
          startActivityForResult(Intent.createChooser(i, "اختار ملف"), REQ_FILE);
          return true;
        } catch (Exception e) {
          fileCallback = null;
          return false;
        }
      }

      @Override
      public void onPermissionRequest(PermissionRequest request) {
        try {
          request.grant(request.getResources());
        } catch (Exception e) {
        }
      }
    });

    setContentView(web);
    web.loadUrl(START_URL);
    if (!hasLocation()) askLocation();
  }

  private boolean hasLocation() {
    if (Build.VERSION.SDK_INT < 23) return true;
    return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
  }

  private void askLocation() {
    if (Build.VERSION.SDK_INT < 23) return;
    requestPermissions(new String[] {
        Manifest.permission.ACCESS_FINE_LOCATION,
        Manifest.permission.ACCESS_COARSE_LOCATION
    }, REQ_LOCATION);
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    if (code != REQ_LOCATION) return;
    boolean granted = false;
    for (int r : results) if (r == PackageManager.PERMISSION_GRANTED) granted = true;
    if (geoCallback != null) {
      geoCallback.invoke(geoOrigin, granted, false);
      geoCallback = null;
      geoOrigin = null;
    }
  }

  @Override
  protected void onActivityResult(int requestCode, int resultCode, Intent data) {
    if (requestCode == REQ_FILE) {
      Uri[] out = null;
      if (resultCode == RESULT_OK && data != null && data.getData() != null) {
        out = new Uri[] { data.getData() };
      }
      if (fileCallback != null) {
        fileCallback.onReceiveValue(out);
        fileCallback = null;
      }
      return;
    }
    super.onActivityResult(requestCode, resultCode, data);
  }

  @Override
  public boolean onKeyDown(int keyCode, KeyEvent event) {
    if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
      web.goBack();
      return true;
    }
    return super.onKeyDown(keyCode, event);
  }

  private String offlinePage() {
    return "<!doctype html><html lang='ar' dir='rtl'><head><meta charset='utf-8'>"
        + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
        + "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08121f;"
        + "color:#eaf2fb;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center;padding:24px}"
        + ".m{width:64px;height:64px;border-radius:20px;background:linear-gradient(150deg,#22d3a6,#0f8f74);"
        + "display:grid;place-items:center;font-weight:900;color:#04231c;font-size:22px;margin:0 auto 16px}"
        + "h1{font-size:18px;margin:0 0 8px}p{font-size:13px;color:#9fb4cc;line-height:1.8;margin:0 0 18px}"
        + "button{background:#22d3a6;color:#04231c;border:0;border-radius:14px;padding:13px 22px;"
        + "font-weight:800;font-size:14px;font-family:inherit}</style></head><body><div>"
        + "<div class='m'>MM</div><h1>مشوارك</h1>"
        + "<p>مفيش إنترنت دلوقتي.<br>اتأكد من الاتصال وجرّب تاني.</p>"
        + "<button onclick=\"location.replace('" + START_URL + "')\">جرّب تاني</button>"
        + "</div></body></html>";
  }
}
