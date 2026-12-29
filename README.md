# FACE SWITCH LIVE — Website Prototype

A browser-based fictional face-effect studio. It uses the device camera and MediaPipe Face Landmarker to position decorative character details over the user's own live preview.

## Run it

1. Upload `index.html`, `style.css`, and `app.js` to a GitHub repository.
2. Enable GitHub Pages in the repository settings (Deploy from a branch, root folder).
3. Open the HTTPS website in Chrome and allow camera access.
4. Choose a character and press **Start camera**.

You can also run it locally with a local web server. Camera access generally requires HTTPS or localhost.

## Included

- Four fictional effects: Cyber Hero, Moon Fox, Pixel Alien, Royal Star.
- Live face landmark tracking.
- Camera start/stop controls.
- Snapshot download.
- Responsive phone and desktop layout.

## Important limitations

- This is a face-effect prototype, not a realistic face-swap or identity-replacement system.
- Camera video is processed in the browser; this code does not upload or store the camera feed.
- The face-tracking library and model are loaded from public CDNs, so internet access is required.
- A normal website cannot insert its camera output into WhatsApp's native video-call camera. WhatsApp Web does not provide a standard third-party virtual-camera API. This prototype therefore offers its own local preview, not WhatsApp call integration.
- For a real multi-person calling feature, a separate WebRTC calling system and a signaling service would need to be built. Any future use should clearly disclose synthetic effects and require permission from people whose likenesses are used.

## Files

- `index.html` — page structure
- `style.css` — responsive styling
- `app.js` — camera, face tracking, effects and snapshot logic
