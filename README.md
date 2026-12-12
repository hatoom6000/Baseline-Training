# Baseline Training

Use Sync to connect your devices. Without sign-in the training log stays in the current browser.

## One-time setup for the owner

1. Sign in at https://supabase.com/dashboard and create a project.
2. Open SQL Editor, choose New query, paste [setup.sql](setup.sql) and run it once.
3. In Authentication, open Users and choose Add user, then Create new user. Enter your email and a new training password. Select Auto Confirm User for your own email. You can disable new signups under Authentication settings.
4. Copy the project URL and publishable key from Connect or Project Settings. The key begins with sb_publishable_. Never put a secret key, service role key or database password in this app.
5. On the device with your workouts, open Sync and download a backup. Enter the URL, publishable key, email and training password. Wait for Synced before signing in on your other device.

## Daily use

Open the same hosted app on both devices. Keep it open until Synced. It checks for updates every 12 seconds while visible and when returning to the app. Save plan edits explicitly. Use one tab per device.

A new web address starts with separate browser storage. If you used an older file, open the updated index.html in the same location and browser first and download a backup if the data appears. Restore the backup on the new site before connecting.

If both copies changed, Review lets you choose a complete log. It does not merge workouts. Back up both before choosing. Disconnect keeps local data on the device. Use only on personal devices.
