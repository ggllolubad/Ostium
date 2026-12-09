# Play-data relay

The game sends finished play-data records (scripts/telemetry.gd) to this small Cloudflare Worker. The Worker files
each one in the private repo `ggllolubad/ostium-playdata`. The GitHub key stays on the Worker, so the game carries no
secret: anyone who digs through the game files finds only the Worker's public address, which can do nothing but file
records shaped like the game's.

## One-time setup (Cole)

1. **The data repo.** On GitHub, create a new **private** repository named `ostium-playdata` under `ggllolubad`, and
   tick "Add a README file" so it has a `main` branch.
2. **The key.** GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new
   token. Name it "Ostium play-data relay". Repository access: **Only select repositories**, `ostium-playdata`
   only. Permissions: **Contents: Read and write** (nothing else). Copy the token; it starts `github_pat_`.
3. **The Worker.** Make a free account at https://dash.cloudflare.com. Workers & Pages > Create > Create Worker,
   name it `ostium-playdata`, Deploy, then Edit code: replace everything with `worker.js` from this folder and
   Deploy again.
4. **The key on the Worker.** The Worker's Settings > Variables and Secrets > Add: type **Secret**, name
   `GITHUB_TOKEN`, value the token from step 2. Save and deploy.
5. **Tell Claude the Worker's address** (it looks like `https://ostium-playdata.<your-name>.workers.dev`). It goes
   into `RELAY_URL` in scripts/telemetry.gd, and from the next build on, games send their records there. Records made
   before that wait on players' machines and go with the first build that has the address.

With the command line instead of steps 3 and 4: `npx wrangler deploy` in this folder, then
`npx wrangler secret put GITHUB_TOKEN`.

## Checking it

`curl -X POST <address> -d '{}'` answers `400 unknown kind`: the Worker is up. Real records appear in the repo as
`descents/<yyyy-mm>/...` and `sessions/<yyyy-mm>/...`.

## If the key leaks or the relay is abused

Delete the token on GitHub (the Worker then answers 502 and games keep their records until a new key is set), or
delete the Worker. Either stops all writes at once; the game needs no update.
