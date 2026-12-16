# Bellygram update — 10 December 2026

- Replaced the Reels tab row with Type and Platform dropdowns.
- Removed the Reels search field and standalone Add Reel button from the Reels page.
- Reels are now presented in a larger vertical, snap-scrolling player; reel creation remains in the global + menu.
- Redesigned the reel comments panel and composer.
- Added mobile chat thread/list switching with a back control and browser-back support.
- Added a visible Requests shortcut in the chat list; incoming follow requests remain actionable with Confirm and Ignore.
- Added a neutral white silhouette for accounts without an uploaded profile photo.
- Added direct audio-file preview to Notes and audio controls for Stories when a direct audio URL is supplied.
- Documented YouTube Data API key setup and the limits of Spotify/Instagram music playback.

Validation: `node --check public/app.js` passes. A full browser/database end-to-end test has not been run in this environment.


## Follow-up media update
- Added Spotify search through the official Web API (server-side credentials) and Spotify embed support for tracks, albums, playlists and eligible music videos.
- Added Spotify sharing from the Create menu and song selection in Notes; stories can link out to Spotify without synchronizing Spotify audio with video.
- Added optional description/tags for Instagram Reel links and made creator handle optional.
- Expanded reels player sizing for desktop and mobile, replaced the Instagram blockquote card with the official Reel embed iframe, and set YouTube embeds to request unmuted playback (browser autoplay rules still apply).
- Mixed public posts and a sample of public reels into Home.
- Refreshes YouTube Shorts every three hours and varies feed order by account and hour.
