# Inbox

Weekly GitHub collectors (`.github/workflows/collect.yml`) write what they find here as `<agent>/<date>.json` and open a pull request. Merging the pull request accepts the
candidates; the server then stages them in the Agents tab for the usual review. `seen.json` remembers what has been proposed so nothing is proposed twice. Facts only:
identifiers, titles, years and links, never passages of a source's text. See `docs/data-collection-practice.md`.
