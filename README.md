# Gridsmoke Live Wallpaper

A Chrome new-tab extension with an animated dark gradient and a custom geometric display font inspired by the supplied weekday reference.

## Install

1. If you downloaded the ZIP, extract it to a folder you intend to keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Open a new tab. If Chrome asks whether to keep the new-tab change, choose **Keep it**.

## Customize

Click **Customize** to enter edit mode. Drag any widget to move it. The panel closes when you start dragging so you can use the whole screen. You can also focus a widget and use the arrow keys to move it, or hold Shift for larger steps.

Use a widget’s **×** to remove it from the page. Open **Customize → Widgets** and switch it back on to restore it. Each shortcut has its own position and visibility switch. **Add shortcut** saves a website, and the trash button deletes a saved custom shortcut. Select **Done** to leave edit mode. Your layout saves automatically on this device.

Under **Customize → Wallpaper**, import a local image or video. The extension keeps one imported wallpaper alongside the **Ember haze** default. The player pauses and resumes motion. Playback pauses when the tab is hidden, and the initial motion setting follows your reduced-motion preference.

Custom shortcuts automatically load the website’s favicon. If the website’s standard favicon files are unavailable, Gridsmoke looks up its hostname through Google’s favicon service. The shortcut shows its initial if no icon loads.

Click the weather widget to view the next few hours or search for a different city. The initial city is Bengaluru, as in the reference. Weather comes from [Open-Meteo](https://open-meteo.com/). The default gradient, bundled weekday font, and layout work offline.
