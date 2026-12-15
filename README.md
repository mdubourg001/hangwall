# Hangwall

Preview an Instagram profile (mobile app) before publishing. Everything stays in the browser, nothing is sent to a server.

```sh
npm install
npm run dev      # development
npm run build    # static site in dist/
npm run preview  # try the build
```

`dist/` must be served by a web server (any static host works, sub-folders included); opening it through `file://` does not work.

## Where to change what

- `src/lib/model.ts`: Instagram rules (3:4 grid, 3 pins, 20 items per carousel, feed ratios)
- `src/phone/`: replica of the app
- `src/panel/`: editing panel
- `src/lib/project.ts`: `.hangwall` file format (files saved as `.instagrid`, the former name, still open)
