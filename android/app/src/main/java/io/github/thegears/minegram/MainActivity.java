package io.github.thegears.minegram;

import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends BridgeActivity {

    private static final String REMOTE_BASE = "https://thegears.github.io/MineGram-Roguelike/";
    private static final String OTA_PREFS = "minegram_ota";
    private static final String KEY_OTA_VERSION = "ota_version";
    private static final int CONNECT_TIMEOUT_MS = 5000;
    private static final int READ_TIMEOUT_MS = 8000;

    private static final Pattern CACHE_NAME_PATTERN =
        Pattern.compile("CACHE_NAME\\s*=\\s*[\"']([^\"']+)[\"']");
    private static final Pattern PRECACHE_BLOCK_PATTERN =
        Pattern.compile("PRECACHE_URLS\\s*=\\s*\\[(.*?)]", Pattern.DOTALL);
    private static final Pattern QUOTED_ENTRY_PATTERN =
        Pattern.compile("[\"']\\./([^\"']+)[\"']");

    private final ExecutorService otaExecutor = Executors.newSingleThreadExecutor();
    private volatile boolean webReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        splashScreen.setKeepOnScreenCondition(() -> !webReady);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        hideSystemBars();

        if (getBridge() != null) {
            WebView initialWebView = getBridge().getWebView();
            if (initialWebView != null) {
                initialWebView.setBackgroundColor(Color.parseColor("#070b14"));
            }
            getBridge().addWebViewListener(new WebViewListener() {
                @Override
                public void onPageLoaded(WebView webView) {
                    webView.postDelayed(() -> webReady = true, 80);
                }

                @Override
                public void onReceivedError(WebView webView) {
                    webReady = true;
                }
            });
        }
        new Handler(Looper.getMainLooper()).postDelayed(() -> webReady = true, 2500);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView == null) {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                    return;
                }
                webView.evaluateJavascript(
                    "(typeof window.handleAndroidBack === 'function' ? window.handleAndroidBack() : false)",
                    value -> {
                        if (!"true".equals(value)) {
                            runOnUiThread(() -> {
                                setEnabled(false);
                                getOnBackPressedDispatcher().onBackPressed();
                                setEnabled(true);
                            });
                        }
                    }
                );
            }
        });

        otaExecutor.execute(this::checkAndApplyOtaUpdate);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemBars();
        }
    }

    private void hideSystemBars() {
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
            controller.hide(WindowInsetsCompat.Type.systemBars());
        }
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        otaExecutor.shutdownNow();
    }

    private void checkAndApplyOtaUpdate() {
        File stagingDir = null;
        try {
            SharedPreferences capPrefs = getSharedPreferences(
                com.getcapacitor.plugin.WebView.WEBVIEW_PREFS_NAME,
                MODE_PRIVATE
            );
            SharedPreferences otaPrefs = getSharedPreferences(OTA_PREFS, MODE_PRIVATE);

            String capPath = capPrefs.getString(com.getcapacitor.plugin.WebView.CAP_SERVER_PATH, null);
            String currentVersion;
            if (capPath != null && !capPath.isEmpty() && new File(capPath).exists()) {
                currentVersion = otaPrefs.getString(KEY_OTA_VERSION, null);
            } else {
                currentVersion = readBundledCacheName();
            }

            byte[] swBytes = fetchUrl(REMOTE_BASE + "sw.js?t=" + System.currentTimeMillis());
            if (swBytes == null || swBytes.length == 0) return;
            String swText = new String(swBytes, StandardCharsets.UTF_8);

            String remoteVersion = parseCacheName(swText);
            if (remoteVersion == null || remoteVersion.isEmpty() || remoteVersion.equals(currentVersion)) {
                return;
            }

            List<String> files = parsePrecacheUrls(swText);
            if (files.isEmpty()) return;

            String safeVersion = remoteVersion.replaceAll("[^a-zA-Z0-9._-]", "_");
            File bundlesRoot = new File(getFilesDir(), "ota_bundles");
            File finalDir = new File(bundlesRoot, safeVersion);
            File stagingRoot = new File(getFilesDir(), "ota_staging");
            stagingDir = new File(stagingRoot, safeVersion);

            deleteRecursive(stagingDir);
            if (!stagingDir.mkdirs() && !stagingDir.exists()) return;

            String cacheBust = "?v=" + safeVersion;
            for (String relPath : files) {
                byte[] data = "sw.js".equals(relPath)
                    ? swBytes
                    : fetchUrl(REMOTE_BASE + relPath + cacheBust);
                if (data == null || data.length == 0) {
                    deleteRecursive(stagingDir);
                    return;
                }
                File outFile = new File(stagingDir, relPath);
                File parent = outFile.getParentFile();
                if (parent != null && !parent.exists() && !parent.mkdirs()) {
                    deleteRecursive(stagingDir);
                    return;
                }
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(data);
                }
            }

            if (!bundlesRoot.exists() && !bundlesRoot.mkdirs()) {
                deleteRecursive(stagingDir);
                return;
            }
            if (finalDir.exists()) {
                deleteRecursive(finalDir);
            }
            if (!stagingDir.renameTo(finalDir)) {
                deleteRecursive(stagingDir);
                return;
            }
            stagingDir = null;

            File[] existing = bundlesRoot.listFiles();
            if (existing != null) {
                for (File dir : existing) {
                    if (!dir.getAbsolutePath().equals(finalDir.getAbsolutePath())) {
                        deleteRecursive(dir);
                    }
                }
            }

            capPrefs.edit()
                .putString(com.getcapacitor.plugin.WebView.CAP_SERVER_PATH, finalDir.getAbsolutePath())
                .apply();
            otaPrefs.edit()
                .putString(KEY_OTA_VERSION, remoteVersion)
                .apply();

            final String newBasePath = finalDir.getAbsolutePath();
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || getBridge() == null) return;
                WebView webView = getBridge().getWebView();
                if (webView == null) return;
                webView.evaluateJavascript(
                    "(typeof appState !== 'undefined' && appState.activeScreen === 'game')",
                    value -> {
                        if (!"true".equals(value) && getBridge() != null) {
                            getBridge().setServerBasePath(newBasePath);
                        }
                    }
                );
            });
        } catch (Throwable ignored) {
            if (stagingDir != null) {
                deleteRecursive(stagingDir);
            }
        }
    }

    private String readBundledCacheName() {
        try (InputStream is = getAssets().open("public/sw.js")) {
            byte[] bytes = readAllBytes(is);
            return parseCacheName(new String(bytes, StandardCharsets.UTF_8));
        } catch (Throwable ignored) {
            return null;
        }
    }

    private String parseCacheName(String swText) {
        Matcher m = CACHE_NAME_PATTERN.matcher(swText);
        return m.find() ? m.group(1) : null;
    }

    private List<String> parsePrecacheUrls(String swText) {
        Set<String> result = new LinkedHashSet<>();
        Matcher blockMatcher = PRECACHE_BLOCK_PATTERN.matcher(swText);
        if (blockMatcher.find()) {
            String block = blockMatcher.group(1);
            Matcher entryMatcher = QUOTED_ENTRY_PATTERN.matcher(block);
            while (entryMatcher.find()) {
                String path = entryMatcher.group(1);
                if (path != null && !path.isEmpty() && !path.contains("..")) {
                    result.add(path);
                }
            }
        }
        result.add("sw.js");
        return new ArrayList<>(result);
    }

    private byte[] fetchUrl(String urlStr) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setUseCaches(false);
            conn.setRequestProperty("Cache-Control", "no-cache");
            if (conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                return null;
            }
            try (InputStream is = conn.getInputStream()) {
                return readAllBytes(is);
            }
        } catch (Throwable ignored) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private byte[] readAllBytes(InputStream is) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = is.read(buf)) != -1) {
            bos.write(buf, 0, n);
        }
        return bos.toByteArray();
    }

    private void deleteRecursive(File file) {
        if (file == null || !file.exists()) return;
        File[] children = file.listFiles();
        if (children != null) {
            for (File child : children) {
                deleteRecursive(child);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }
}
