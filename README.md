# Karine Grigoryan – Portfolio

Static site in three languages: `index.html` (EN), `portfolio-ru.html`, `portfolio-hy.html`.
All three pages share `style.css`, `script.js` and `gallery-data.js`. Only the text differs between them.

## Adding or replacing photos

1. Put the photo in its collection folder (`faberzhe`, `jewellery`, `new year`,
   `paper and bead flowers`, `ceramics`). Photos are shown in file-name order: `1.jpeg`, `2.jpeg`, … `10.jpeg`.
2. Run:

   ```
   python3 tools/build_images.py
   ```

   This shrinks large photos, makes the grid thumbnails in `<folder>/thumbs/`,
   and updates `gallery-data.js`. You don't need to edit the HTML.

Requires Python 3 with Pillow (`pip install pillow`).

## Site address

The page metadata (link previews, search engines, language alternates) uses
`https://hegrine.github.io/karine-portfolio/`. If the site moves to another address,
search-and-replace that URL in the three HTML files.
