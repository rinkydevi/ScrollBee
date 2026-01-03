# Scrollbee 🐝

**Scrollbee** is a smart browser extension that automatically scrolls to the next video on **YouTube Shorts** and **Instagram Reels** once the current video finishes. It allows for a hands-free viewing experience and includes built-in ad skipping.

## Features

-   **Auto-Scroll**: Automatically detects when a Short or Reel ends and scrolls to the next one.
-   **Loop Prevention**: Smart detection for looped videos to ensure you don't get stuck watching the same content twice.
-   **Ad Skipping**: Automatically detects and skips ads on both YouTube Shorts and Instagram Reels within the first 2 seconds.
-   **Toggle Switch**: Easily enable or disable the extension via the popup menu.

## Installation

Since this extension is not yet on the Chrome Web Store, you need to install it manually (Developer Mode).

1.  **Download/Clone the Repository**:
    ```bash
    git clone https://github.com/yourusername/Scrollbee.git
    ```
    *(Or download the ZIP file and extract it)*

2.  **Open Chrome Extensions**:
    -   Open Google Chrome (or any Chromium browser like Edge, Brave).
    -   Navigate to `chrome://extensions/` in the address bar.

3.  **Enable Developer Mode**:
    -   Toggle the switch **"Developer mode"** in the top-right corner of the page.

4.  **Load the Extension**:
    -   Click the **"Load unpacked"** button in the top-left.
    -   Select the folder where you downloaded/extracted **Scrollbee**.

5.  **Done!**:
    -   The Scrollbee icon should appear in your browser toolbar.

## Usage

1.  Navigate to [YouTube Shorts](https://www.youtube.com/shorts) or [Instagram Reels](https://www.instagram.com/reels/).
2.  Start watching a video.
3.  Sit back! The extension will automatically scroll to the next video when the current one finishes.
4.  To pause the auto-scroll, click the Scrollbee icon in the toolbar and toggle the switch to **OFF**.

## Permissions

-   `storage`: To save your ON/OFF preference.
-   `host_permissions`: Access to `*.youtube.com` and `*.instagram.com` to detect video playback and scroll events.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[MIT](LICENSE)
