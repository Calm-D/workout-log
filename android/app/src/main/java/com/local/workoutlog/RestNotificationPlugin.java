package com.local.workoutlog;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RestNotification")
public class RestNotificationPlugin extends Plugin {

    private static final String CHANNEL_ID = "rest-countdown-v2";

    @PluginMethod
    public void show(PluginCall call) {
        Integer id = call.getInt("id");
        Long endAt = call.getLong("endAt");
        String title = call.getString("title", "组间休息");
        String body = call.getString("body", "");
        String shortText = call.getString("shortText", "组间休息");

        if (id == null || endAt == null) {
            call.reject("id and endAt are required");
            return;
        }

        try {
            Context context = getContext();
            NotificationManager manager = ContextCompat.getSystemService(context, NotificationManager.class);
            if (manager == null) {
                call.reject("NotificationManager is not available");
                return;
            }

            createChannel(manager);

            Intent intent = new Intent(context, MainActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, pendingFlags);

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_workout)
                .setContentTitle(title)
                .setContentText(body)
                .setShortCriticalText(shortText)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(true)
                .setWhen(endAt)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setSound(null)
                .setSilent(Build.VERSION.SDK_INT < Build.VERSION_CODES.O)
                .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(false);

            Notification notification = builder.build();
            addLiveUpdateExtras(notification);
            NotificationManagerCompat.from(context).notify(id, notification);
            call.resolve();
        } catch (Exception error) {
            call.reject(error.getMessage());
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Integer id = call.getInt("id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        try {
            NotificationManager manager = ContextCompat.getSystemService(
                getContext(),
                NotificationManager.class
            );
            if (manager != null) {
                manager.cancel(id);
            }
            call.resolve();
        } catch (Exception error) {
            call.reject(error.getMessage());
        }
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                intent.putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
            } else {
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + context.getPackageName()));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject(error.getMessage());
        }
    }

    private void createChannel(NotificationManager manager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "休息实时倒计时",
            NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription("组间休息的实时倒计时，锁屏也可见");
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        channel.setSound(null, null);
        channel.enableVibration(false);
        channel.setShowBadge(false);
        manager.createNotificationChannel(channel);
    }

    private void addLiveUpdateExtras(Notification notification) {
        if (Build.VERSION.SDK_INT < 36) return;
        boolean hasPromotedOngoing = false;
        try {
            Notification.Builder.class.getMethod("setRequestPromotedOngoing", boolean.class);
            hasPromotedOngoing = true;
        } catch (NoSuchMethodException ignored) {
            // Android 16 GA uses the colorized promotion path.
        }
        Bundle extras = notification.extras;
        if (hasPromotedOngoing) {
            extras.putBoolean("android.requestPromotedOngoing", true);
        } else {
            extras.putBoolean("android.colorized", true);
        }
    }
}
