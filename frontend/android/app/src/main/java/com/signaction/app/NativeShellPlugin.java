package com.signaction.app;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Small native helpers for the web app: Android Settings, and system bars that follow the app's theme. */
@CapacitorPlugin(name = "NativeShell")
public class NativeShellPlugin extends Plugin {
    /** Opens SignAction's page in Android Settings, so a refused microphone permission can be allowed. */
    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", getContext().getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open settings", e);
        }
    }

    /** The theme the app is showing (the user can pick one that differs from the phone's). */
    @PluginMethod
    public void setTheme(PluginCall call) {
        boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        if (getActivity() instanceof MainActivity) {
            ((MainActivity) getActivity()).setAppDark(dark);
        }
        call.resolve();
    }
}
