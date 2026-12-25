# Dispatch Weather

Windows app and web page for Salt Lake City to Denver via I-80/I-25, Reno via I-80, and Las Vegas via I-15.

Opening the page requests a fresh NWS hourly forecast and raw wind-gust grid for each highway checkpoint. Enter departure time, average speed, and trailer configuration to recalculate weather during each segment's estimated passage. Medium rollover screening applies above 30 and below 50 mph. High applies at 50 mph or above. Both sustained wind and gusts are checked. Missing data is shown as incomplete. The app updates the displayed route per visitor. The original ArcGIS Online map item is linked separately.

The page includes wind charts, five hours of NOAA nowCOAST radar, and printable route reports. DOT coverage is partial. COtrip is queried when browser access permits, while official DOT links cover the other corridor states. Current closures, chain requirements, vehicle dimensions, and permits require verification on the agency sites. Forecast lower winds do not establish DOT reopening.

The web version lives in `docs/` and is served by GitHub Pages from the `docs` folder of the main branch. No build or secrets are required. Serve locally from `docs/` with `python -m http.server 8765` and open http://localhost:8765/.

Each visit defaults to departure now and 55 mph average speed. Adjust these for the planned trip. Use Refresh conditions to request another assessment while the page stays open.

Data sources include the National Weather Service API, NOAA nowCOAST, COtrip, and highway geometry from USDOT/FHWA NHS 2025 with the Cheyenne connector from BLM/WYDOT.

## Phone app (iPhone and Android)

Open https://yukihikohatta.github.io/Weather-Effects-on-Commercial-Routes/ on the phone, then:

- **iPhone:** in Safari, tap Share, then Add to Home Screen.
- **Android:** in Chrome, open the ⋮ menu, then tap Add to Home screen or Install app.

It opens full screen from its own icon and picks up site updates automatically. The app opens without a signal, but forecasts, alerts, radar and DOT data always need one and are never cached. When you change a page file, update the `?v=` numbers in `docs/index.html` and `VERSION` in `docs/sw.js` to the same new value.

## Windows app

Download `DispatchWeather.exe` from the repo root or from Releases and run it; no install is needed. It shows the app in its own window using Microsoft Edge WebView2 (included with Windows 10 and 11). Internet access is still required for maps and weather data. The .exe is not code-signed, so Windows SmartScreen may warn on first run (More info → Run anyway).

## Container image

For running your own copy of the web app with Docker:

```
docker run -p 8080:80 ghcr.io/yukihikohatta/dispatch-weather
```

Then open http://localhost:8080/. Pushing a version tag such as `v1.3.0` builds and publishes a new image.

## Repository layout

- `DispatchWeather.exe` — the Windows app.
- `windows/` — C# project that builds the .exe. It packs the page files from `docs/` at build time.
- `docs/` — the page files (also the GitHub Pages site).

To rebuild the .exe with the .NET 8 SDK or later:

```
cd windows
dotnet publish -c Release -o publish
```

Then copy `windows/publish/DispatchWeather.exe` to the repo root.
