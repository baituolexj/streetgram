# Publish a street history page

Use Node 22.18+ and npm from the repository root. This produces a standalone HTML page with a fictional story and a historical reveal for each street. It needs no server, account, API key or map. It leaves the Malaysian app unchanged. The live feed, uploads and quizzes belong to the full app.

```sh
npm ci
cp city/example.json city/my-town.json
npm run city -- city/my-town.json
```

Open `city/dist/index.html` in your browser. Right-click the street name to copy a direct link, then expand the history to check the source. Upload just that HTML file as `index.html` to any static host. Rerun the command after edits.

## Make it yours

1. Replace the London example with your own title and language code, such as `ms`. Translate both labels. Keep the fiction label explicit.
2. Add one object per street to `streets`. Write an imagined moment in `story` and a verifiable statement in `fact`. Link directly to the evidence in `source`. The builder checks the URL format. A reader should check the claim.
3. Use your own name, text and artwork. Check the [content licence](../CONTENT-LICENSE.md) before reusing any material. Keep the [MIT notice](../LICENSE) with copies of the software.
4. To share your work, [open a community issue](https://github.com/baituolexj/streetgram/issues/new/choose) with your public page and source. There is no need to send a pull request to publish independently.
