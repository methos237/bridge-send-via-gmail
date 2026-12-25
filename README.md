# Adobe Bridge 2027: Send via Gmail Setup & Usage Guide

This guide covers how to install, configure, and use the **Send via Gmail** extension scripts (`GmailSettings.jsx` and `SendViaGmail.jsx`) in **Adobe Bridge 2027** on Windows and macOS.

---

## Prerequisites

1. **Adobe Bridge 2027** installed on Windows or macOS.
2. **A Gmail Account with 2-Step Verification Enabled.**
3. **macOS Only:** Python 3 installed (macOS will automatically prompt you to install Xcode Command Line Tools if `python3` is not already present).

---

## Step 1: Generate a Gmail App Password

Google blocks standard account passwords from third-party scripts. You must create a dedicated 16-character App Password:

1. Open your Google Account settings and navigate to **Security**.
2. Ensure **2-Step Verification** is turned **On**.
3. Use the search bar at the top of your Google Account page to search for **App passwords**.
4. Enter a name for the app (e.g., `Adobe Bridge`) and click **Create**.
5. Copy the **16-character password** displayed on screen.

---

## Step 2: Install the Startup Scripts

Ensure you have both script files ready:
* `GmailSettings.jsx` (provides the settings configuration window)
* `SendViaGmail.jsx` (provides the right-click thumbnail send command)

To install them in Adobe Bridge 2027:

1. Launch **Adobe Bridge 2027**.
2. Open **Preferences**:
   * **Windows:** Press `Ctrl + K`
   * **macOS:** Press `Cmd + K`
3. In the left sidebar, click **Startup Scripts**.
4. Click **Reveal Scripts in Explorer** (Windows) or **Reveal Scripts in Finder** (macOS).
5. Copy or move both **`GmailSettings.jsx`** and **`SendViaGmail.jsx`** into the folder that opens.
6. Close and restart **Adobe Bridge 2027**.
7. When Bridge prompts you to confirm enabling the new startup scripts (`GmailSettings` and `SendViaGmail`), click **Yes** for both.

---

## Step 3: Configure Your Gmail Settings

Before sending files for the first time, save your credentials and email defaults:

1. In the top menu bar of Adobe Bridge, go to **Tools > Gmail Settings...**.
2. Fill in the fields:
   * **Gmail Address:** Your full Gmail address (e.g., `yourname@gmail.com`).
   * **App Password:** Paste the 16-character App Password generated in Step 1.
   * **Default Subject:** Customize your default subject line. You can include the `{count}` placeholder to automatically insert the number of selected files (e.g., `Photos from Adobe Bridge ({count} files)`).
   * **Default Message Body:** Enter the default email body text you want pre-filled in the send dialog.
3. Click **Save Settings**.

> **Where are settings stored?**  
> Your settings are saved locally in your user profile directory under Bridge's User Data folder as `Bridge_Gmail_Settings.txt` so you do not need to edit any code to update your defaults.

---

## Step 4: How to Send Images via Gmail

1. Browse to a folder in **Adobe Bridge 2027** and select one or more image files.
2. **Right-click** on any of the selected thumbnails.
3. Choose **Send via Gmail...** from the context menu.
4. Review the window title to verify the file count and total attachment size (e.g., `Send 4 File(s) via Gmail (12.40 MB / 20 MB)`).
5. Enter the recipient's email address in the **To:** field, adjust the **Subject** or **Message** if needed, and click **Send Email**.
6. The email will send silently in the background without opening any terminal or command prompt windows, and a confirmation alert or notification will appear once complete.

---

## Attachment Size Limits & Troubleshooting

* **20 MB Attachment Limit:** Gmail enforces a 25 MB total message limit, which includes ~33% overhead from Base64 email encoding. The script checks your selection upfront and alerts you if the raw files exceed **20.00 MB** so you can select fewer files or export smaller JPEGs first.
* **Resizing Large Files:** If you are working with high-resolution RAW, PSD, or TIFF files, use Bridge's **Export** panel or **Tools > Photoshop > Image Processor** to generate lightweight JPEGs before emailing.
* **Authentication Errors:** If you receive an authentication failure message, verify that 2-Step Verification is still active on your Google Account and generate a fresh App Password under **Tools > Gmail Settings...**.
