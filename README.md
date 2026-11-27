# Desk portfolio

Neha Pandey's portfolio as a place: a dark loading bar, a camera that steps into the room, desk objects that react when you hover them, and a scroll that walks the camera into the monitor, where the desktop holds the work.

Plain HTML, CSS and JavaScript. No build step.

```
python3 -m http.server 4173
```

- `index.html`: loader, room, desktop markup
- `styles.css`: all styling; the desktop UI lays itself out from its own size (container queries), so the copy on the painted monitor matches the full-screen one
- `main.js`: content (`PROJECTS`), desk objects (`SPOTS`, polygons in image pixels), sound, camera, intro
- `?stage=desk` skips the loader, `?stage=desktop` lands on the desktop, `?fp=0.5` freezes the camera for a preview

Clicking a desk object does nothing yet beyond a wiggle; that is the next piece.
