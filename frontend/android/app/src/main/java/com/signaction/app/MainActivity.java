package com.signaction.app;

import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Edge-to-edge and safe-area insets are handled by Capacitor's SystemBars (env(safe-area-inset-*) in the page).

    /** The theme the app shows, which the user can set apart from the phone's. Null (follow the phone) until the page reports it. */
    private Boolean appDark = null;

    void setAppDark(boolean dark) {
        appDark = dark;
        runOnUiThread(this::applySystemBarAppearance);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativeShellPlugin.class);
        super.onCreate(savedInstanceState);

        applySystemBarAppearance();

        final WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
            settings.setDomStorageEnabled(true);
            String defaultUa = settings.getUserAgentString();
            if (defaultUa != null && !defaultUa.contains("SignActionAPK")) {
                settings.setUserAgentString(defaultUa + " SignActionAPK/1.0");
            }
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applySystemBarAppearance();
    }

    private void applySystemBarAppearance() {
        boolean isNightMode = appDark != null
            ? appDark
            : (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        // The app's canvas colour, seen behind the keyboard and on older WebViews around the page.
        int bgColor = isNightMode ? Color.parseColor("#050914") : Color.parseColor("#F3F6FC");
        getWindow().getDecorView().setBackgroundColor(bgColor);

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isNightMode);
            controller.setAppearanceLightNavigationBars(!isNightMode);
        }
    }
}
