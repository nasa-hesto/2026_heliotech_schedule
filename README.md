# HELIOTECH and Orbital Flight Symposium web agenda

A static, full-screen agenda for the HELIOTECH and Orbital Flight Symposium. Each event day has separate morning and afternoon pages, plus a `posters.html` board listing every poster.

This site developed by [Alex Young](https://github.com/calexyoung) (NASA).

# Website 

Hosted on github pages at this url [https://nasa-hesto.github.io/2026_heliotech_schedule/](https://nasa-hesto.github.io/2026_heliotech_schedule/)

## To run from a laptop 

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. Day pages follow the pattern `day1-am.html` through `day5-pm.html`, and `posters.html` shows the poster board. The Posters tab in the top nav links to it from every page.

Two review sets are available:

- With eclipse curves: `http://localhost:8000/`
- Without eclipse curves: `http://localhost:8000/no-eclipse/`

## To Refresh the schedule

The content comes from two tabs of the Google Sheet, https://docs.google.com/spreadsheets/d/1dndTgjaPie5OsKDNHxlJ91uZucsYCBXKky8Z1FvRnCU/edit: the schedule tab (121 entries) and the `posters` tab.

To regenerate it:

1. Fetch both tabs directly from the sheet's Google Visualization export:

   ```bash
   curl -sL "https://docs.google.com/spreadsheets/d/1dndTgjaPie5OsKDNHxlJ91uZucsYCBXKky8Z1FvRnCU/gviz/tq?tqx=out:html&gid=2098855467" -o sheet.html
   curl -sL "https://docs.google.com/spreadsheets/d/1dndTgjaPie5OsKDNHxlJ91uZucsYCBXKky8Z1FvRnCU/gviz/tq?tqx=out:html&sheet=posters" -o posters.html
   ```

   (Or open each tab in a browser and save the table HTML by hand — either produces the same input.)

2. Run `python3 tools/generate.py sheet.html posters.html`.

The posters argument is optional: `python3 tools/generate.py sheet.html` refreshes only the schedule and preserves the posters already in `schedule-data.js`.

The generator rewrites `schedule-data.js` and both 12-page review sets (5 days × AM/PM + index + posters). Each page references `styles.css`, `app.js`, and `schedule-data.js` with a content-hash query string (`?v=…`) so browsers cache them but pick up changes immediately. Because the hashes are baked into the HTML at generation time, rerun the generator after editing `styles.css` or `app.js` so the pages point at the new version. It expects exactly 121 schedule entries across the five day labels (`Aug-31` through `Sept-4`) and raises an error if the count changes, so update the check in `tools/generate.py` when the program grows or shrinks. Posters have no fixed count — the generator reads every row of the `posters` tab that has a title and numbers them in sheet order. Shared styling and behavior live in `styles.css` and `app.js`.
