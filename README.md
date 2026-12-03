# Mehran Khan portfolio

The static portfolio is served from the repository root on [GitHub Pages](https://kattikhelmk-designer.github.io/mehran-khan-portfolio/). It uses HTML, CSS, and browser JavaScript.

## Preview locally

Run `python -m http.server 8000` in the repository root and open `http://localhost:8000/`. The browser loads JavaScript modules over HTTP.

## Update the project gallery

1. Add the preview image to `assets/`. Use a compressed landscape image with the subject near the center. Cards display a consistent landscape crop regardless of the video’s format.
2. Edit the matching entry in `projects.js`. Use a unique `id`, a descriptive `category`, and at least one matching gallery category in `filters`. Set the description, objective, role, and the software actually used in `tools`. Add meaningful alternative text in `thumbnailAlt`.
3. Set the `video` and its `aspectRatio` to `'16:9'`, `'9:16'`, or `'1:1'`. Enter an actual runtime in `duration` such as `'1:24'`. Use `null` and an empty duration for an unfinished video.
4. Keep `status: 'Concept Project'` or `status: 'Coming Soon'` until the project is ready. Once it is ready, use `status: ''` or an accurate label. Set `featured: true` to move an entry ahead of the other projects.
5. To remove a project, delete its object from `projects`. Open the updated gallery and test each affected filter and detail.

The included concept images are illustrative artwork. Replace them with your own project thumbnails as your work becomes available.

## Video sources

| Source | Example configuration |
| --- | --- |
| Local MP4 | `{ type: 'mp4', src: 'assets/videos/my-project.mp4' }` |
| HTTPS MP4 | `{ type: 'mp4', src: 'https://media.example.com/my-project.mp4' }` |
| YouTube | `{ type: 'youtube', id: 'VIDEO_ID_11' }` |
| Vimeo | `{ type: 'vimeo', id: '123456789' }` |
| Unlisted Vimeo | `{ type: 'vimeo', id: '123456789', hash: 'abc123def0' }` |

Use the ID from the YouTube or Vimeo share URL and enable embedding on the provider. Players load when a visitor opens the project and use native playback controls. Encode MP4 files as H.264 with AAC for broad compatibility. For a local MP4 with dialogue, add WebVTT captions using `captions: [{ src: 'assets/videos/my-project.en.vtt', language: 'en', label: 'English' }]` in the video object. For embeds, upload captions to the video platform.

To replace the showreel placeholder, update `showreel` with its title, description, thumbnail, duration, format, and video source. Playback becomes available when a supported source is configured.

## Contact, CV, and publishing

The inquiry form opens a draft in WhatsApp or an email app, where the visitor reviews and sends it. Contact details appear in `index.html` and draft destinations are in `main.js`.

Keep the CV at `Muhammad_Mehran_Khan_CV.pdf` in the repository root. Both download links use this filename. Publish on the existing GitHub Pages source branch and verify the page and PDF at the public URL. The sitemap is served under the portfolio path. A project repository cannot control crawler rules at the domain root.
