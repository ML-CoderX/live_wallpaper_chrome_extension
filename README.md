# Apex Live Wallpaper

A Chrome new-tab extension with an animated red Formula One scene and a custom geometric display font inspired by the supplied weekday reference.

## Install

1. If you downloaded the ZIP, extract it to a folder you intend to keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Open a new tab. If Chrome asks whether to keep the new-tab change, choose **Keep it**.

## Customize

Click **Customize** to enter edit mode. Drag any widget to move it. The panel closes when you start dragging so you can use the whole screen. You can also focus a widget and use the arrow keys to move it, or hold Shift for larger steps.

Use a widget’s **×** to remove it from the page. Open **Customize → Widgets** and switch it back on to restore it. Each shortcut has its own position and visibility switch. **Add shortcut** saves a website, and the trash button deletes a saved custom shortcut. Select **Done** to leave edit mode. Your layout saves automatically on this device.

Under **Customize → Wallpaper**, import a local image or video. The extension keeps one imported wallpaper alongside **Rosso Corsa**. The player pauses and resumes motion. Playback pauses when the tab is hidden, and the initial motion setting follows your reduced-motion preference.

Custom shortcuts automatically load the website’s favicon. If the website’s standard favicon files are unavailable, Apex looks up its hostname through Google’s favicon service. The shortcut shows its initial if no icon loads.

Click the weather widget to view the next few hours or search for a different city. The initial city is Bengaluru, as in the reference. Weather comes from [Open-Meteo](https://open-meteo.com/). The bundled scene, font, and layout work offline.

## Artwork

The built-in image generator created the still in `assets/rosso-corsa.webp`. The bundled ten-second video animates the smoke around the car. The weekday uses the locally bundled `assets/apex-display.ttf`.

<details>
<summary>Wallpaper generation prompt</summary>

Create an ultrawide 16:9 cinematic photorealistic motorsport wallpaper, 2560x1440. A single gorgeous scarlet red modern Formula One race car number 16 seen perfectly straight on, camera low at front wing height. Precisely centered left-right, car fills the middle 49% of the picture width. Top of roll hoop at 42% picture height; massive layered carbon-fibre front wing near 77% height; realistic visible reflections underneath on dark polished asphalt. The hero car is crisply defined with dark racing slicks, a beautifully modeled cockpit halo and delicate silver and red edge highlights. A moody night launch in a cavernous black burgundy studio with powerful red backlighting, dense vivid scarlet volumetric smoke billowing behind car especially around midframe left and right. Dark quieter maroon near-black top quarter and bottom edges. High production automotive campaign photograph, rich red analog film grain, strong symmetry, glamorous dramatic low key wide framing. Full bleed image alone, no user interface, typography, people or overlays.

</details>
