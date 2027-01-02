<p align="center">
  <img src="src-tauri/icons/icon.png" width="128" height="128" alt="Pokémon TCG Academy icon">
</p>

<h1 align="center">Pokémon TCG Academy</h1>
[Trainer Studio on Story Mode](docs/trainer-studio.md) · Open `/studio` for painted portrait review.

<p align="center">
  Learn the Pokémon Trading Card Game by playing it: 109 real decks, an AI opponent, and a coach that explains every move.<br>
  In English, Turkish, Japanese and Spanish. Runs in the browser or as a macOS app, and works offline.
</p>

<p align="center">
  <a href="https://github.com/f/pokemon-tcg/releases/latest"><img src="https://img.shields.io/github/v/release/f/pokemon-tcg?label=release&color=ffcb05" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/f/pokemon-tcg?color=3c5aa6" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/macOS-11%2B%20·%20Apple%20Silicon-1d2a5a" alt="macOS 11+ on Apple Silicon">
  <img src="https://img.shields.io/badge/languages-EN%20·%20TR%20·%20JA%20·%20ES-2a75bb" alt="Languages: English, Turkish, Japanese, Spanish">
</p>

<p align="center">
  <a href="https://pokemon.space.fast">Play online</a> ·
  <a href="#install">Install</a> ·
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#decision-engines">Engines</a> ·
  <a href="#development">Development</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="docs/screenshots/board.webp" alt="A game in progress: your Pokémon at the bottom, Gary's at the top, the move list with the Professor's ratings on the right" width="100%">
</p>

## Install

### Play in your browser

**[pokemon.space.fast](https://pokemon.space.fast)**: the landing page, and the game itself at [/play](https://pokemon.space.fast/play/).
The browser version plays with the built-in CPU engine and needs nothing installed. For smarter opponents (Kev on your Mac, Jev in
the cloud) and offline play, install the macOS app.

### macOS app

```bash
brew install --cask f/tap/pokemon-tcg
```

This installs **Pokemon TCG** to your Applications folder (Apple Silicon, macOS 11 or newer). Card images, fonts and icons ship inside the app, so it plays with no internet connection.

The app is ad-hoc signed, not notarized with an Apple Developer ID. The cask removes the download quarantine for you. If you install the DMG from [Releases](https://github.com/f/pokemon-tcg/releases) by hand, macOS blocks the app the first time: allow it in **System Settings → Privacy & Security**, then open it again.

### TrueNAS SCALE Custom App

On SCALE 24.10 or newer, use [compose.yaml](compose.yaml) for a self-updating
Custom App. The NAS needs access to Docker Hub for Node 24 and Caddy 2 and to
`codeload.github.com` for the public game archive. Players need internet
access for artwork that still uses remote URLs. Keep the app on a trusted LAN. Registration is open.
Caddy serves HTTP and HTTPS by default. Use HTTPS for passwords. Use a unique password. An administrator can reset player passwords.

1. Create three directories or datasets. Give the Apps user and group (UID/GID
   568) read, write and traversal access. Only trusted admins and the app
   should have write access. The game directory contains executable code.
   * `/mnt/vApps/ptcg-academy/game` holds the managed game cache under `.ptcg`.
   * `/mnt/vApps/ptcg-academy/data` holds accounts and saves in `story.sqlite`.
   * `/mnt/vApps/ptcg-academy/tls` holds private CA keys, certificates and ACME
     registration. Only the HTTPS container needs access. Back it up securely.
2. **If upgrading with existing accounts**, stop the old app first. Back up
   the entire old `/data` volume and copy its contents into the new data
   directory, including any SQLite sidecar files. If you already used a host
   path for saves, point the YAML at that same directory. Switching from
   `story-data` to a host path does not migrate files automatically. Keep
   the old volume until you verify login and progress.
3. Edit the existing Custom App YAML or choose **Apps → Discover Apps → ⋮ →
   Install via YAML**. Paste the entire [compose.yaml](compose.yaml).
   Adjust the host paths for `/game`, `/data` and `/assets` if needed.
   Mount your existing image library read-only at `/assets`. The default host
   path is `/mnt/vApps/ptcg-academy/assets`. Give UID 568 read and directory
   traversal access. Omit the assets line if you have no library. Keep it
   separate from the release cache and the database.
   The mounted directory should directly contain `base1` through `base5`,
   `gym1`, `gym2` and `basep`. For example, use `base1/4.png` and
   `base1/4_hires.png`. The suffixes `_high_res` and `_highres` also work.
   PNG, JPEG and WebP files are indexed at startup, every minute and
   when a browser requests the artwork index. Reload the game after adding,
   replacing or removing files. The server can stay running.
   The startup log shows the count and `/api/card-art` lists available sizes.
   Select a card image in Collection, Decks, pack results or Promos to enlarge it.
   The Black Star album tracks all 53 challenge rewards even without a mount.
   See the [artwork filename catalog](docs/artwork.csv) for all eight folders
   and the [artwork guide](docs/artwork.md) for sizing, aliases and poster behavior.
   Optional artwork overrides use the same mount. For example, place
   `trainers/bug-catcher-sam.png`, `trainers/brock.png`, `trainers/lt-surge.png`,
   `decks/gym-brock.png` or `packs/base1.png` under the assets directory.
   Trainer names are lowercase with periods removed and spaces replaced by
   hyphens. Deck and pack filenames use their deck key or set ID.
   Local development can set `CARD_ASSETS` to the image library path.
   Changing from HTTP to HTTPS creates a new browser origin. Arcade saves
   and preferences remain on the old origin. Story accounts stay in SQLite.
4. Save and open `http://NAS-IP:30878/play/` after startup, or configure DNS
   and certificate trust below for `https://ptcg.mydomain.local:30443/play/`. The container
   fetches the game, prepares the browser files and runs story tests on
   new downloads. There is no source checkout or Docker build to manage.

**Updating** — use **Stop** then **Start** in TrueNAS after a push to
`feature/story-mode`. Every container start, including automatic restarts,
checks that branch. Active battles end on restart. The game stays on the
same version during play. To hold a version or roll back, set `GAME_REF`
to a full compatible Git commit SHA and save the YAML. Back up data first.
The updater keeps the current and previous game versions. If download or
preparation fails, it logs a warning and starts the cached active version
when available. First startup requires a successful download. Check the
app logs for the archive hash and any fallback warning.

TrueNAS stores the pasted YAML separately. Only changes to the deployment
configuration itself require repasting it. Stop the app before backing up
or restoring the complete data directory. Protect this directory as private.

### HTTPS and certificate renewal

Edit the quoted settings under **https → environment** in the saved
TrueNAS YAML and redeploy. Use a lowercase hostname for `DOMAIN` without
a scheme, port or path.

| HTTPS_ENABLED | REDIRECT_HTTP | Behavior |
| --- | --- | --- |
| `"true"` | `"false"` | Default. HTTP on 30878 and HTTPS on 30443 |
| `"true"` | `"true"` | Temporary HTTP redirect to HTTPS, preserving path and query |
| `"false"` | Either | HTTP only. No TLS listener or certificate requests |

The Compose port mapping and certificate volume remain configured in
HTTP-only mode. If a browser remembers the previous permanent redirect,
clear its cached redirect or test in a private window. HTTP sends passwords
and session cookies in plaintext. Use it only on a trusted LAN.
Keep `STORY_SECURE: "auto"` and leave the game backend on the private
Compose network. It trusts the protocol header set by Caddy. HTTP and
HTTPS use separate sign-ins with the same accounts. Only HTTPS sessions
use Secure cookies. Sign in again after upgrading.

Caddy issues and renews certificates
automatically and reuses its persisted account and keys on redeploy.

* **Local name** — Let's Encrypt cannot issue a certificate for a `.local`
  address. The default `ptcg.mydomain.local` uses Caddy's private CA.
  Map the name to the NAS LAN IP on each device or in local DNS. Some
  clients reserve `.local` for multicast DNS and may need a hosts entry.
  After first startup, securely copy only the public root certificate from
  `/mnt/vApps/ptcg-academy/tls/caddy/pki/authorities/local/root.crt`
  on the NAS to each client. Verify its fingerprint against the NAS copy.
  On Windows, import into **Trusted Root Certification Authorities** for
  the kiosk user or computer. Trusting this CA authorizes it to certify
  other domains too. Protect its private keys and never distribute them.
* **Let's Encrypt** — change `DOMAIN` to a registered hostname you control.
  Point public DNS at the validation endpoint, including any AAAA record.
  For TLS-ALPN-01, forward external TCP 443 to NAS TCP 30443. HTTP-01
  can use external TCP 80 forwarded to 30878. Keep validation reachable
  for renewals. These must reach Caddy directly. Do not forward the
  TrueNAS management UI. Public forwarding can expose the game, open
  registration and admin login. Keep the default LAN configuration unless
  you intend this exposure. Check the HTTPS container logs for issuance
  errors. Public certificates need no local CA installation.

For a single-window Microsoft Edge kiosk, launch Edge directly at the game
URL so there is no earlier page in the tab history. For example, on Windows:

```cmd
start msedge --kiosk https://ptcg.mydomain.local:30443/ --edge-kiosk-type=fullscreen
```

**Quit** on the deck selection screen requests that the browser close the
current window. If Edge refuses, the game shows a reminder to press Alt+F4.
A web page cannot send Windows keystrokes or force Edge to exit. Windows
Assigned Access may automatically relaunch the kiosk after it closes.

### Local Docker development

To build your checkout with the Dockerfile and a named save volume, use
[compose.local.yaml](compose.local.yaml). This tests local edits without
fetching the GitHub branch. Resolve `ptcg.mydomain.local` to the Docker
host and run the smoke tests on an idle instance.

```sh
docker compose -f compose.local.yaml up -d --build --wait
docker compose -f compose.local.yaml cp https:/data/caddy/pki/authorities/local/root.crt ./tcg-root.crt
NODE_EXTRA_CA_CERTS=./tcg-root.crt node tests/standalone.mjs https://ptcg.mydomain.local:30443
NODE_EXTRA_CA_CERTS=./tcg-root.crt node tests/multiplayer.mjs https://ptcg.mydomain.local:30443
docker compose -f compose.local.yaml down
```

### Account administration

Before restarting the TrueNAS app, check **Live players** in the admin console.
Match rows appear first. Local, Story and bot games show as **In match**.
Human opponents show as **In multiplayer match**. Waiting in a lobby counts
as **In menu**. Each signed-in account appears once, with multiplayer taking
priority. Each unsigned browser tab has its own temporary guest label.

This is a live estimate from the web game's notice check-ins. Allow about
10 seconds for changes. Idle and background matches still count. Closed or
disconnected tabs expire after 90 seconds. Suspended browsers, older clients
that have not reloaded since installation and offline games can be missing.
Activity is held in memory and starts empty after a server restart.


Open `/admin` on the game server. The single administrator username is
`admin`. Registering a trainer with this name grants no administration rights.
On a new installation, open `/admin` over HTTPS. Read the latest **Admin setup
code** in the TrueNAS app logs and enter it along with a new password of at
least 16 characters, twice. Sign in as `admin`. Only people who can read the
server logs should have access to the setup code. It expires after 15 minutes
or a restart. Reload the page after expiry to generate another.

Under **Player notice**, select an account or **All players** and send
up to 500 characters of plain text. The game checks every five seconds
during menus and battles. Notices appear in order, without pausing timers.
**Acknowledge** dismisses the message across the account's devices. Existing
accounts receive missed messages on their next login. Broadcasts are also
visible to anonymous arcade guests while connected, so keep them public.

The server stores a random salt and scrypt verifier in the administrator table
in `/data/story.sqlite`. Keep the same data volume across deployments and
back it up securely. No YAML credential is needed. Existing credentials
skip setup. An explicit `TCG_ADMIN_PASSWORD_HASH` overrides the saved login
while configured. The saved login takes precedence over legacy plaintext
sources. To disable administration set `TCG_ADMIN_PASSWORD_HASH: ""`.

#### Optional preconfigured administrator

To skip interactive setup, supply a precomputed hash instead.

1. Run this command in a trusted terminal with Python 3 (the TrueNAS host
   shell works). It prompts privately for a new random password. Store the
   password in a password manager. Only the salted scrypt verifier is printed.

   ```sh
   python3 -c 'import getpass,hashlib,secrets; p=getpass.getpass("Admin password: "); len(p)>=16 and len(p.encode())<=512 and p==getpass.getpass("Repeat password: ") or exit("Enter matching passwords of at least 16 characters and at most 512 bytes."); s=secrets.token_bytes(16); print("TCG_ADMIN_PASSWORD_HASH: scrypt-v1:"+s.hex()+":"+hashlib.scrypt(p.encode(),salt=s,n=131072,r=8,p=1,maxmem=268435456).hex())'
   ```

2. Paste the printed line under `environment` alongside `STORY_DB` in the
   TrueNAS Custom App YAML. Keep your actual verifier out of Git and logs.
   Anyone with a copy can try password guesses offline. Use HTTPS for administration. Save and redeploy the app.
3. Sign in at `/admin` as `admin` using the password you entered. You can
   rename accounts, reset passwords, change coin and redemption token balances, and suspend or
   restore login. Blank passwords preserve the existing password. Changes
   to access invalidate player sessions and pending story rewards.
   Under **Redemption tokens**, enter the new totals for 1×, 5× and 10×
   booster tokens, preconstructed deck tokens, challenger tokens and accessory tokens.
   Save changes to apply them. One accessory token buys a collector card back,
   a collector coin or a defeated trainer’s deck box and coin together.
   Choose **Redeem** on the shop item to spend a token and keep your coins.
   If a balance changes during editing, refresh the list and review the new totals.
   A rename frees the previous trainer name. Choose **View transactions**
   to inspect purchases, sales, trades, victory rewards and balance adjustments
   recorded since this update. History follows the account through renames.

Players can choose **Report bug** in Arcade, Story Mode’s **•••** menu or
match settings. Reports are limited to 300 characters and saved in the story
database. Open **/admin → Bug reports** for the newest reports, including
the submission time and trainer name or an Arcade guest label.

For migration, remove any old `TCG_ADMIN_PASSWORD` environment setting.
After verifying the new login, remove the old `admin-password` file beside
`story.sqlite`. Rotate passwords previously stored in plaintext, especially
if backups contain the old file. Without a saved login or a configured hash, removing the last legacy
credential enables first-time setup.
An empty or malformed hash disables administration. To rotate the password,
generate a new line, replace the setting and redeploy.

Administrator sessions expire after 30 minutes, on server restart or when
another administrator login succeeds. Run `node tests/admin.mjs` for the
isolated authentication and account tests.

### Friday tournaments

Open **Story Mode → Tournaments**. Friday registration runs from 5:00 to
5:30 pm on the server. The format rotates weekly. Existing TrueNAS installs
should add `- /etc/localtime:/etc/localtime:ro` under the app's `volumes`
in the pasted YAML and redeploy so the container uses the NAS clock.
Check the next event time on the tournament page, shown in your device's
time zone. The server must be running during registration. From **/admin → Tournaments**,
choose a format and start a five-minute registration window at any time
when no other event is active. Edit Challenger balances in the account form.

The tournament dashboard shows the current phase, countdown, draft readiness,
match results and standings. Choose a round for its scorecard, or select the
bracket to zoom. In **Admin → Tournaments**, choose **Players** to size a
one-off Limited, Unlimited or Draft event. Use **Friday players** and
**Save Friday size** to set future weekly events independently. Sizes run
from 16 (the default) to 128 in steps of eight. Registration locks the size.
Entry fees, payouts and events already underway stay unchanged.

At 16 players the whole event uses double elimination. Larger events use
single elimination until four undefeated players remain. The semifinals
start a four-player double-elimination bracket. The shuffled roster assigns
opening byes when needed. For example, a 24-player field has eight initial
matches and eight byes, leaving 16 players. A bye awards no win or prizes.

Players can follow the current event in **Story Mode → Tournaments**, even
after elimination. Each round shows how many matches have finished. Choose
a round to see check-ins, prizes taken, winners and how each match ended.
The scorecards and enlarged bracket refresh automatically during play.

In **Story Mode → Tournaments → Past tournaments**, select the podium
thumbnail for a zoomable final bracket. Expand the event to see all
placements, wins and prizes taken. Players eliminated at the same lower
bracket stage share fifth, seventh, ninth or thirteenth place. Each completed event saves a
thumbnail, high-resolution graphic and results in the account database.
The latest completed bracket from before this upgrade is imported if still
available. Private deck lists and draft pools are excluded from the archive.

Gary and other CPU trainers fill vacancies if at
least one person registers. Entry is final. Your trainer name and equipped
title appear on the bracket. Select **Play tournament match** at the start
of each round in which you play. During double elimination, your first loss moves you to the lower
bracket. Your second eliminates you. The lower final awards third place to
its loser. Its winner must defeat the undefeated finalist twice, triggering
a reset match if they win the grand final. A 16-player field plays 30 or 31 matches. Larger fields play two or three more matches than the number of entrants. The 12-minute clock starts for the
whole round. At timeout, more prizes taken wins. Ties go to the sole
attendee or a coin toss. Leaving an active match forfeits it. Bracket and
draft progress persist in SQLite. Live battles run in memory, so avoid
restarting the application during a tournament.

| Format | Entry in coins or one Challenger token | First | Second | Third |
| --- | ---: | ---: | ---: | ---: |
| Limited (preconstructed) | 500 | 4,000 | 2,400 | 1,600 |
| Unlimited (custom allowed) | 500 | 4,000 | 2,400 | 1,600 |
| Draft | 800 | 1,200 | 500 | 300 |

Decks lock at registration or after draft construction. Each podium place
earns a format achievement. Winners can equip their title in Achievements.

Draft begins with five minutes to study a random 30-card starter. Pick and
confirm one card per pass from Base Set, Jungle, Fossil and Team Rocket
boosters. Each pick lasts up to one minute and defaults to a random card.
Energy slots are resampled from non-Energy pack slots. After 44 picks,
build a legal 60-card deck within five minutes. Lock it or receive the
suggested deck. You keep the saved deck, all 74 cards and its basic Energy.

**Trades → Create trade request** can offer a whole custom deck. Posting
transfers the deck and its 60 cards into escrow, including reserved copies.
Cards needed by other decks, favorites and tournament locks remain protected.
Cancelling or expiry restores the deck. Accepting adds it to the buyer's
saved decks and transfers all cards under the usual promo eligibility rules.

### Kanto Story Mode

Open **Story Mode** on the deck selection screen. Create a trainer account
or sign in on another device using the same server. Sign out on shared devices.
Sessions expire after 30 days. Battles run on the server with the Classic CPU
rules. Progress saves between battles. Leaving a battle forfeits it. Starting
another story battle on the same account supersedes the previous battle.

* **Trainer studio** opens from your portrait in the top right or **••• → Avatar**.
  Choose a face, pose and landscape. Customize facial features, accessories and colors, including both jacket panels. **Save avatar** updates your account across devices.
  Before a battle, the skippable VS screen shows both portraits, display names,
  deck boxes and deck names. Your portrait stays in the battle header.
  Mounted trainer images take precedence over the built-in illustrations.
* **Journey** begins with Ash and runs through 35 battles. After Victory
  Road, defeat Lorelei, Bruno, Agatha and Lance in order before challenging
  Gary. Each victory saves your progress. Existing champions can rematch
  the Elite Four without losing their completion or Hard Mode unlocks.
  Use the dark bar
  directly below the tabs to switch between **Map** and **Battle List**.
  Pick a cleared stop for a rematch. After Seafoam, visit Cinnabar Lab and face Blaine.
  Follow Route 21 north to Viridian for Giovanni, then face Vic, Lee and Jin
  on the way to the Elite Four. Existing saves keep credit for relocated wins
  in both difficulties. First wins give 120 coins and a booster, or 350 coins,
  a badge and the leader’s deck at a gym. Rematches pay 85 coins for trainers or
  245 for gym leaders, without another pack or deck. Hard Mode adds 25% to
  these amounts, rounded to the nearest 5 coins. First wins pay 150 or 440 coins
  and rematches pay 105 or 305 coins, respectively.
* **Battle challenges** unlock separately after beating Gary in Standard
  and Hard Mode. Choose restrictions on a Journey rematch before starting.
  Short hand removes two opening cards before mulligan bonuses. No Trainers
  blocks playing Trainer cards from hand. Stand firm prevents manual retreats.
  Active only limits Energy attachments from hand to the Active Pokémon.
  One, two, three or four selections add 5%, 10%, 25% or 30% to victory
  coins. The game applies the bonus to the rounded base and rounds the total
  to the nearest 5 coins in both modes. Selections apply to one battle. Legendary rematches
  use Standard challenges. PvP and tournament payouts are unchanged.
* **Gym rematches** share cooldowns across Standard and Hard Mode. After a
  rematch win, that leader rests for 60 minutes. Refresh early with three
  wins over different non-gym Journey opponents. Each completed Story league
  PvP match also counts as one step toward each resting leader, win or lose.
  Three consecutive gym rematch wins put all gym rematches on hold for 30
  minutes or until you beat two different trainers. A trainer win breaks
  the streak. Both timers run together and both must clear. A trainer can
  count once toward each active timer. Legendary battles, losses to CPU
  opponents, concessions and disconnects give no progress. First clears
  stay available and losing a gym battle allows an immediate retry.
  Select a clock on the Journey map or a resting leader in Battle List
  for the countdown and progress.
* **Daily bonuses** are awarded on the first rematch victory against each
  opponent per UTC day, shared across difficulties. Add 50 coins for a
  trainer, 75 for a gym leader or 50 for a legendary encounter after
  challenge rounding. Midnight UTC resets eligibility without clearing timers.
* **Administration** → **Accounts** → **Story Mode · Gym cooldowns and daily
  bonuses** controls both durations, both early refresh goals, the streak
  limit and all three bonuses. Set minutes or bonus coins to zero to disable
  that reward or timer. Load defaults fills the form. Save reward settings
  writes to the Story database and takes effect without redeployment.
  Reopen Journey to refresh an already open preview.
* **Shop** lists all 26 Classic decks in the same groups as Arcade. Each
  group shows how many you own. Ash is the starter and eight decks are gym
  rewards. The other 17 are available for purchase as you progress. The anime
  Brock and Misty decks unlock with Gym Challenge. Thunderstorm is listed in
  Base Set 2 and unlocks with Fossil because it includes Fossil cards.
  Sets unlock as you advance, including Fossil after the Cinnabar
  Lab scientist. Trainer first wins award the latest set unlocked by that
  battle, including Team Rocket from Biker Rex through the Silph Co. grunt.
  Shop boosters cost 80 coins. Purchases and trainer rewards always contain
  eleven distinct cards from their set. Cards can repeat across packs.
  Each pack has three uncommons and one rare. Base
  Set and Base Set 2 add five commons and two basic Energy, the two Gym
  sets add six commons and one basic Energy, and the other sets add seven commons.
  Each pack rolls independently. The game assigns one in three
  rare slots to the holo pool. In Team Rocket, one in 24 of those rolls gives
  the secret rare instead (one in 72 overall). Each printing within the
  selected pool has an equal chance. These are game settings, not verified
  historical manufacturing odds.
  Five boosters cost 400 coins, ten cost 800, 24 cost 1,600 and 36 cost 2,100.
  Review the item, price and remaining balance before confirming each purchase.
  Each shop deck costs 400 coins. **Buy again** adds all 60 cards to your collection each time while keeping one deck entry.
* **Side quests** includes four one-time trainer trades. Give a spare Abra on
  Route 2, Poliwhirl in Cerulean, Spearow in Vermilion or Raichu on Cinnabar.
  Choose which printing to give before confirming. Win a special battle to
  receive one guaranteed holo. Zapdos opens at the Power Plant after Koga,
  Articuno in Seafoam after Explorer Sol, Moltres on Victory Road after
  Giovanni and Mewtwo in Cerulean Cave after Champion Gary. Each opponent
  starts with the featured card Active. Losses can be retried freely.
  Rematches pay 85 coins per win. Each legendary card is awarded only once.
* **Trades** lets you offer up to ten different printings with one to four
  spare copies each. Ask for coins, one type of booster or deck token, or
  one to four copies of another printing. Each trade exchanges the whole lot.
  The server holds the cards for 14 days. Cancel a listing to reclaim them
  early. Expired listings return the cards automatically on the next visit.
  Other players can complete a trade while you are offline. Open **Trade
  receipts** in the Story header to review each completed exchange.
  Wishlist counts exclude your own account. Use the highlighted cards in
  the offer picker or sort **Collection → Cards** by wishlist count.
* **Collection** opens Cards, with Decks, Promos and Accessories alongside.
  The **•••** menu contains Arcade, Audio, Dark mode, Multiplayer, Replay
  introduction and Sign out.
* **Shop → Card buyback** supports individual sales from Collection and
  bulk sales. In **Collection → Keep copies per printing**, save an account-wide
  reserve for sales and trainer trades (default 4). A reserve of 0 allows selling
  the last copy. Favorites and deck requirements stay protected. Basic Energy
  bulk sales also respect an additional threshold, initially 24. Bulk sales apply across the whole collection.
  Preview the quantities and total before accepting. Basic Energy sells for
  1 coin, commons for 2, uncommons for 5, rares for 15, holo rares for 30
  and secret rares for 75. Promos are excluded from buyback.
  A trade can award a promo only if the recipient has completed its challenge.
  Favorites and the largest quantity needed by any unlocked or saved deck
  are protected from sales and trades. **For trade** excludes a printing
  from bulk sales. Trade tags are private. Other players see aggregate wishlist counts.
* **Promos** lists 53 Black Star challenges. Select **View challenge**
  to jump to an unlocked battle with the required original deck selected.
  The opponent must take no more than the stated number of Prizes.
  For example, defeat Brock with Ash while conceding at most one Prize for
  Mewtwo #3. Challenges work on first wins and rematches. The server awards
  a copy on every qualifying win. Existing accounts receive one playable
  copy for each challenge previously completed. The album counts unique
  challenges and displays the number of copies owned separately.
  In **Decks**, filter by **Black Star Promos**. All 53 are listed as
  [Unlimited legal](https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/cards/en/basep.json)
  and are playable under the game's Classic rules. The four-copy limit
  applies across all printings of a name. Birthday Surprise uses an
  honor-system prompt. Scizor can pay its Metal cost with Rainbow Energy.
* **Collection** tracks 53 promos and 705 expansion printings across Base Set (102), Jungle (64),
  Fossil (62), Base Set 2 (130), Team Rocket (83 including number 83/82),
  Gym Heroes (132) and Gym Challenge (132). Reprints count separately.
  Select a set to check progress, filter by ownership or rarity and open
  **Card details** on owned cards. Added printings use local text-based
  faces. Set metadata comes from [Pokémon TCG Data](https://github.com/PokemonTCG/pokemon-tcg-data/tree/master/cards/en).
  Run `node tests/classic.mjs` to check numbering, attack execution and
  inventory conservation. These smoke tests do not verify every interaction
  against tournament rulings. For example, Sabrina’s ESP rerolls a single
  flip in this implementation.
* The collection lets you search and filter your cards and sort by name,
  set and number, quantity, type or HP. **Hide basic Energy** keeps Special
  Energy visible and has no effect on the deck editor.
* **Decks** shows your unlocked and custom decks. Open **Deck cover** in
  the editor to choose from 16 locally rendered designs. Save a copy of a
  preconstructed deck or save changes to a custom deck. The selected cover
  follows your account across devices. Mounted deck images take priority
  over the built-in covers for preconstructed decks.
  Choose a deck to view its
  cards or use **All decks** to go back. Switch from **In deck** to **All cards**
  to add other cards you own. Edit a copy of any unlocked deck or clear
  its list and build from scratch. Each of up to 20 custom decks can reuse
  your collection. Choose 60 owned cards, at least one Basic Pokémon and
  at most four copies of each name across sets except basic Energy.

Story product designs, opponent avatars and map landmarks use local
[OpenMoji illustrations](public/vendor/openmoji/README.md) under CC BY-SA 4.0.

For local development use Node 24. The default SQLite file is
`.story/story.sqlite`. Set `STORY_DB` to choose a different writable path outside `public/`.
Run `node tests/story.mjs` for an isolated test with an in-memory database.
Static hosting and the desktop build omit Story Mode.

Each side of the playmat displays a deck box and coin beside the draw and discard piles.
Arcade Gary uses his deck’s standard box and the gold coin. Kanto trainers use themed
boxes and coins, with gym badges on leaders’ coins. In multiplayer, opponents see
your coin, deck box and deck name after pairing. Custom deck IDs and lists stay private.

### Multiplayer on the same server

The Node container
serves the game and matchmaking on the existing port. Guests can still play.

During a multiplayer battle, open **Stickers** in the match header to choose
from three packs of six illustrated expressions. Each player sees captions in
their selected language. Stickers disappear after a few seconds and are sent
only to your opponent, with a three-second cooldown and no chat history.
Select **Mute opponent stickers** in the picker to hide them for this match.

Select **Audio** on the Arcade or Story Mode screen to control menu music,
match music and sound effects independently. Energy attachments have a short
sound for each type, with a layered sound for multi-type cards. These cues
follow the sound effects setting even when animations are disabled. Arcade and Story Mode have
separate looping themes. Browsers may require a click or keypress before
playing audio. Menu music initially follows your saved match music preference. Turning match music on in the Audio
panel previews the track until the panel closes. Saved browser preferences,
including mute, take precedence.

Each music selector offers **Default**, **Shuffle** or any of 36 tracks. Try Fernlight Café, Island Ferry or Starlit Waltz for menus,
or Voltage Rush, Sparring Partners or Prism Pursuit for battles. Both selectors
include all 36. Supported browsers decode tracks for continuous looping.
Default uses the Arcade and Story themes in their respective menus and
a unique theme for each of the eight gym leaders, four Elite Four members, the Kanto Champion and four legendary encounters. Other matches use Battle Table. Choose Shuffle to open a separate checklist
for each selector. Keep at least one song selected. Shuffle plays each song three times before drawing another. Each list resumes independently after interruptions and cycles through its selections before repeating. You can also change these choices in
match settings.

Gym leaders, the Elite Four and the Champion get a skippable 10-second entrance before the VS screen.
The trainer opens alone against the venue. Three featured Pokémon slide in from
opposite sides at 2, 3.6 and 5.2 seconds, then individual supporters fade in 125 ms apart starting at 7 seconds with a venue-specific
cheer. Reduced motion replaces the slides with fades. The sound effects toggle
controls the venue and cheers independently of music. Each ten-second venue track starts with the trainer, accents the three arrivals and fades before the match. See the [venue cue sheet](docs/league-sound.md). The supporter mixes use recorded cheers, applause and pool sounds from CC0 sources listed in `public/audio/LICENSE.txt`. Rebuild the clips with
`python3 scripts/supporter-sounds.py` using NumPy and FFmpeg.
The game uses the illustration window of each card, falling back to type and HP for
unavailable or text-only prints. To supply a transparent character painting, put
a PNG or WebP named for its card ID in the optional `entrances` folder of
`CARD_ASSETS` (for example `entrances/gym1-56.webp`). Use a centered subject with
transparent margins. The same folder accepts individual trainer cutouts such as
`misty.webp` and separate supporter portraits such as `fans-misty-coach.webp`.
See the [supporter roles](docs/artwork.md#league-battle-entrances) for all 13 venues.
These cutouts are independent of the square portraits used in the VS screen.

Creating a trainer account opens a short introduction to the starter deck,
first battle and badges. Select **Replay introduction** in Story Mode to
view it again without changing progress.

In Story Mode the **Dark mode** toggle in the top bar saves your theme to
your account. Choose **Multiplayer** and use **Match format** to select
**Limited** (preconstructed only) or **Unlimited** (custom or preconstructed).
Deck selections are private while waiting. Limited starts with your
selected preconstructed deck or Ash. Unlimited can use your saved decks. Multiplayer games return to Kanto without advancing the campaign.

Arcade locks in the selected preconstructed deck even when signed in.
Choose Unlimited to allow opponents with custom decks. Enter multiplayer
from Story Mode to play your own saved decks.

**Accessories** shows collected and missing deck boxes, card backs and
coins, with unlock instructions and monthly promotions. **PvP rewards**
sets account defaults. In **Decks**, open any preconstructed or custom deck,
choose its card back and coin, then select **Save designs**. Each setting
can follow the account default, use the standard design, or use a collected
design. Choices follow the deck into Journey, side quests and Story Mode
multiplayer. Saving designs leaves the card list untouched.

A completed match pays 120 shop coins plus 125 more for a win. Draws count
as played. Only Story Mode entrants earn rewards, including when matched
against an Arcade guest. Self-matches, abandoned games, timeouts and errors
award neither player coins or progress. The server credits both accounts
at game end. No claim button is required.

| Matches played | Bonus | Wins | Shop token |
| ---: | --- | ---: | --- |
| 1 | 40 coins | 1 | 1 booster |
| 2 | 60 coins | 2 | 1 booster |
| 5 | Rotating collector back | 5 | 3 boosters |
| 10 | 200 coins | 7 | Preconstructed deck + 2 boosters |
| 12 | Rotating coin | 8 | 4 boosters |
| 15 | 320 coins | 10 | 6 boosters |
| 25 | Second collector back | 12 | Preconstructed deck + 4 boosters |
| 40 | Second rotating coin | 20 | 10 boosters |

The 40-match coins feature Brock, Misty, Lt. Surge and Erika in January,
February, April and May. Koga, Sabrina, Blaine and Giovanni follow in July,
August, October and November. The 12-match tier features the leader six months
away. March, June, September and December feature two non-gym coins each.
All 40 collector coins cycle over five years and all 40 collector backs over
20 months. Each design is also available in the Shop for 1,500 coins.

After defeating a regular trainer, buy their coin and deck box together for
200 coins. To earn a gym leader’s badge card back, win a rematch using their
preconstructed deck while letting them take at most two prizes. Equip each
accessory separately under **PvP rewards → Battle designs**.

Through 12 wins, boosters are individual tokens you can split across unlocked sets.
The 20-win reward is a single 10-pack token.

The tracks reset on the first of each month at 00:00 UTC. Previously earned
designs pay 60 coins on repeat. Unused tokens and designs stay on the account.
In **Shop**, the quantity selector sets the price of a coin purchase.
The separate token buttons show the item and how many tokens you own.
Check the remaining balance in the confirmation window before buying. Pack tokens apply to one set of your choice and
deck tokens include all 60 cards, even for a deck you already own.

Classic invitations and quick matches require the same match format on
both sides. Changing the format or deck
clears pending invitations. Modern remains preconstructed only.

1. Open the same game URL on both devices. Select a deck and click **Multiplayer**. Your temporary player ID (for example, `P-31415`) appears at the
   top of the lobby. Rejoining assigns a new ID.
2. The lobby lists waiting player IDs and their formats. Classic players can
   only battle Classic players, and Modern players can only battle Modern
   players. Deck names and avatars are revealed once the match starts.
3. Choose **Invite** next to a compatible ID. The other player clicks **Accept**
   next to yours. You can cancel a pending invitation. **Quick match** finds compatible invitations and other Quick match players.
   In Story Mode, choose **••• → Multiplayer → Quick match** to keep playing
   while you wait. **Queued · Manage** reopens your existing lobby. Leaving
   Story Mode, entering a tournament battle or signing out cancels the queue.
   When either player joins from Story Mode, both have 20 seconds to accept.
   Your current story battle continues until both accept. Switching ends the
   unfinished battle without rewards. **Decline** removes you from the queue.
   If time runs out, both players remain queued and other opponents get priority.
   The same pair can try again after a 20-second pause. Arcade-only matches
   still start immediately.
4. The inviter (or first Quick match player) calls the opening toss. Both IDs
   appear above the playmat with yours first. Choose an Active
   Pokémon and optional Bench Pokémon. Both players see their own hand at the
   bottom of the same full-window table used for solo games. Drag cards onto
   the board or use the action buttons. Animation, dice and audio preferences
   are local to each device.
5. **Leave match** ends play for both players. Closing or refreshing the page
   ends the session. A disconnected player times out after about a minute.

Use a single server instance on a trusted LAN. Matches and queues are in memory,
with a limit of 32 player sessions. Restarting the server clears them. Multiplayer
keeps the solo table and turn tips. Coach ratings, undo and save/resume are
disabled during online battles. Static hosting and the macOS app omit
matchmaking. The local Node development server also supports two tabs at
the same address.

To check matchmaking on an idle test deployment, run
`node tests/multiplayer.mjs https://ptcg.mydomain.local:30443` from the checkout. This joins real
queues and plays a Classic match while checking a separate Modern match.

### Run it from source

You need Node 21.7+ and `cwebp` (`brew install webp`). This version can use every engine (CPU, Kev and Jev).

```bash
git clone https://github.com/f/pokemon-tcg.git
cd pokemon-tcg
npm install
npm run images   # downloads the card images and makes the WebP copies the game uses
npm start        # → http://localhost:8787
```

### Spectating and tournament replays

Sign in and open the tournament bracket. Select **Watch match** on a live
pairing or **Replay** after the broadcast delay. Use Back or Escape to leave
and choose another pairing. Tournament history also lists saved replays.
Competitors can follow round scores, but live viewing and replays of their
own tournament unlock only after elimination or their final placement match.
A single-elimination loss unlocks viewing immediately. A bye or first loss during double elimination keeps viewing locked.
CPU-only pairings run quickly and are available as replays.

For casual games, both players must check **Allow delayed spectators** in
the multiplayer lobby before matchmaking. Viewers can find these games under
**Watch casual multiplayer** in the tournament panel. Casual games are never
archived. Ordinary solo story battles are private.

The server sends a separate read-only board with public Pokémon, HP, Energy
counts, conditions, attacks and zone counts. It withholds setup, private
prompts, hand contents, deck order and face-down identities. The tournament
bracket tracks results independently and may reveal a winner before playback
ends.

In the admin tournament settings, enable or disable viewing, set the delay
for new matches (15–120 seconds, default 15) and set the live audience limit
per match (1–100 accounts, default 20). Disabling viewing closes current feeds
and hides saved recordings without deleting them.

Tournament replays store up to 600 public snapshots per match in the story
database. Playback compresses thinking time. Very long matches retain the
opening and latest 599 snapshots. Matches ending before a public board appears
have no recording. Include the database in backups as recordings accumulate.

## Features

- **Real decks, real rules.** 26 classic decks from 1999–2000 are played with the rules of that era. 83 modern decks, up to the newest Mega Evolution decks, are played with today's rules. Every card works as printed.
- **Gary, your opponent.** Gary plays every move against you, with the decision engine you choose.
- **Match controls.** Select Game log to fold or reopen it. In Your move, select a category or a card such as Switch to fold its targets. The Attack button on your Active Pokémon opens its legal attacks. You can turn this shortcut off in Settings.
- **Energy payments.** When a discard cost offers different choices, select the attached Energy to spend. Double Colorless pays two retreat units. Super Energy Removal lets you choose your payment and the opposing Energy cards, with the option to stop after one.
- **The Professor, your coach.** The Professor rates your options while you play and marks the best one. After each move you get a comment, and the Professor tracks your chances of winning.
- **Learn as you go.**
  - Hover over any card to see what it does in plain words.
  - Tips explain the rule behind each move.
  - A guided tour walks you through the table, and the How to play page has a diagram of a real card.
- **A table that feels like one.** Coins flip, damage dice roll and attacks play out in an anime-style arena. Prize cards spin as they are revealed, and Dan's Rock-Paper-Scissors becomes a shōnen-manga showdown.
- **Drag and drop.** Pick up a card and only the places it can legally go light up.
- **Four languages.** English, Türkçe, 日本語 and Español cover every screen, rule, card explanation and deck description.
- **Offline.** The built-in CPU engine and local models need no internet. Your game is saved before every decision and resumes where you left off.
- **macOS app.** The app has no title bar (drag the top bar to move the window). Your Jev API key stays in the macOS Keychain.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home.webp" alt="Home screen: pick Classic or Modern, a deck, and Gary's deck"><br><sub><b>Pick a deck.</b> Classic or Modern; the rules that change are listed under the tabs.</sub></td>
    <td width="50%"><img src="docs/screenshots/card-help.webp" alt="Pointing at Gary's Abra: its HP and Energy right now, Weakness, Retreat cost and what its Psyshock attack does"><br><sub><b>Every card explained.</b> Point at any card for its HP, Weakness, Retreat and attacks in plain words.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/attack.webp" alt="Attack arena: Charmander uses Scratch on Meowth"><br><sub><b>Attack arena.</b> Both Active Pokémon meet in the middle of the board.</sub></td>
    <td><img src="docs/screenshots/prize.webp" alt="A Prize card, a Fire Energy, revealed at the centre of the screen"><br><sub><b>Prize cards.</b> Pick one face down and it flips to reveal itself.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/board-ja.webp" alt="A modern game in Japanese with the Professor's suggestions"><br><sub><b>日本語 · Modern rules.</b> The Charizard ex League deck against an Inteleon VMAX.</sub></td>
    <td><img src="docs/screenshots/settings.webp" alt="Settings: decision engine, local models, the Professor and display options"><br><sub><b>Settings.</b> Choose Gary's engine and download local models.</sub></td>
  </tr>
</table>

## Decision engines

Gary and the Professor think with the engine you pick in **Settings** (the gear button, or the engine badge under the title).

| Engine | What it is | Needs |
| --- | --- | --- |
| **CPU** | A rule-based player built into the game | Nothing. Works offline |
| **Local model** | An open decision model from Hugging Face, downloaded once and run on your machine | [uv](https://docs.astral.sh/uv/), disk space and RAM for the model. Works offline after the download |
| **Jev** | TypeSafe's hosted decision model | Internet and a Jev API key. The app stores the key in the macOS Keychain; the web version stores it in `.env` and never sends it back to the browser |

| Local model | Download | Notes |
| --- | --- | --- |
| [Kev-0.8B](https://huggingface.co/jaredpalmer/kev-0.8b) | 1.8 GB | Fast, but noticeably weaker reasoning |
| [Kev-4B](https://huggingface.co/jaredpalmer/kev-4b) | ~9 GB | Balanced; runs on a 32 GB Mac |
| [Kev-9B](https://huggingface.co/jaredpalmer/kev-9b) | 19.5 GB | **Recommended.** The strongest that fits a 32 GB+ Mac |
| [Laya](https://huggingface.co/convaiinnovations/laya) | ~2.3 GB | Tiny encoder, near-instant, much weaker at game decisions |

[Kev](https://github.com/jaredpalmer/kev) is a family of open (Apache-2.0) decision models built on Qwen3.5. Kev speaks the same System One API as Jev: yes/no, choice and score questions, with calibrated probabilities. On its authors' held-out benchmark, Kev-9B scores 0.82 (dev) and 0.85 (test), against 0.86 for Jev.

The first time you pick a Kev model, the game clones and installs Kev and shows download progress in Settings. The model then runs on port 8009.
- The web server puts Kev in `../kev` (or `KEV_DIR`). The app keeps it in its Application Support folder.
- The weights stay in the Hugging Face cache, so the web version and the app share them.
- Laya runs through `uvx`.

While a model is downloading or loading, Gary plays with the CPU engine. Jev is switched off whenever you're offline.

## Decks and rules

Pick **Classic** or **Modern** on the home screen. Modern rules apply automatically when both decks are modern:
- 1 Supporter per turn, and none on the first player's first turn.
- Any number of Items, and 1 Stadium per turn.
- Pokémon Tools stay attached, 1 per Pokémon.
- Abilities work even while the Pokémon is Asleep, Confused or Paralyzed.
- Pokémon ex, V, VSTAR and GX give up 2 Prize cards; Mega Evolution Pokémon ex, VMAX and TAG TEAM give up 3.
- Each player can use 1 GX attack and 1 VSTAR Power per game.

<details>
<summary><b>All 109 decks</b></summary>

**Classic (1999–2000)**

- **Anime trainers:** Ash, Brock and Misty, built from the Pokémon each of them owns in the anime.
- **Base Set theme decks:** Brushfire, Overgrowth, Zap! and Blackout.
- **Jungle:** Water Blast and Power Reserve. **Fossil:** LockDown and BodyGuard.
- **Base Set 2:** Grass Chopper, Hot Water, Lightning Bug, Psych Out and Thunderstorm.
- **Team Rocket:** Devastation and Trouble.
- **Gym Heroes:** Brock's Rock, Misty's Water, Lt. Surge's Lightning and Erika's Garden.
- **Gym Challenge:** Sabrina's Psychic, Koga's Poison, Blaine's Fire and Giovanni's Earth.

**Modern**

- **30th Celebration (September 2026):** the Espeon ex and Umbreon ex Battle Decks.
- **Mega Evolution:** Mega Gengar ex and Mega Diancie ex Mega Battle Decks; Mega Lucario ex and Mega Greninja ex League Battle Decks.
- **Rival Battle Decks:** Marnie and Steven.
- **Deluxe Battle Decks:** Meowscarada ex, Quaquaval ex, Ninetales ex, Zapdos ex, Koraidon ex and Miraidon ex.
- **ex Battle Decks:** Ampharos ex, Lucario ex, Chien-Pao ex, Tinkaton ex, Greninja ex, Kangaskhan ex, Houndoom ex, Melmetal ex, Victini ex, Miraidon ex, Tapu Koko ex and Iron Leaves ex.
- **League Battle Decks:** Miraidon ex, Gardevoir ex, Charizard ex, Dragapult ex and Team Rocket's Mewtwo ex.
- **Sword & Shield League Battle Decks:** Zacian V, Inteleon VMAX, Rapid Strike and Single Strike Urshifu VMAX, Ice Rider and Shadow Rider Calyrex VMAX, Mew VMAX and Origin Forme Palkia VSTAR.
- **Sword & Shield V Battle Decks:** Venusaur V, Blastoise V, Victini V, Gardevoir V, Rayquaza V, Noivern V, Lycanroc V, Corviknight V, Mewtwo V, Melmetal V, Zeraora V and Deoxys V.
- **Sword & Shield theme decks:** Rillaboom, Cinderace, Inteleon, Zacian, Zamazenta, Galarian Darmanitan, Galarian Sirfetch'd, Charizard and Drednaw.
- **Sun & Moon theme decks:** all 23, from Forest Shadow, Roaring Heat and Bright Tide to Lightning Loop and Battle Mind, including Let's Play, Pikachu! and Let's Play, Eevee!.

</details>

Games use 6 Prize cards and today's turn structure: the first player can't attack on their first turn. In classic games, Base Set Trainers can be played without limit each turn, as they were in 1999. Confusion follows the modern rule: on tails, the attack fails and the Pokémon takes 30 damage.

## Development

| Command | What it does |
| --- | --- |
| `npm start` | Web version at http://localhost:8787 |
| `npm run images` | Downloads the card images (safe to re-run) |
| `npm test` | Rules checks plus thousands of headless games on every deck |
| `npm run test:rules` | Only the 257 hand-built rule checks (fast) |
| `npm run test:kev` | 40 games against the local Kev model (port 8009) |
| `npm run app:dev` | The macOS app in development mode |
| `npm run app:build` | The release app and DMG in `src-tauri/target/release/bundle/` |
| `npm run web:build` | The hosted web version in `site/`: the landing page and the CPU-only game (`npm run web:publish` builds and publishes it to Spacefast) |

Building the app needs [Rust](https://rustup.rs) and the Xcode Command Line Tools as well.

### How it fits together

The game is plain JavaScript ES modules with no framework: `public/` is the whole game, and the dev server runs it as is.
- **Rules engine:** `public/engine.js` has no DOM code. The player's UI and the AI connect to it as controllers.
- **Card rules by era:** a chain of engine files adds them, in this order: `engine-modern.js` → `engine-mega.js` → `engine-swsh.js` → `engine-swsh-v.js` → `engine-sm.js`.
- **Backend:** `server.js` serves the files and answers the `/api` calls for engines and decisions.
- **macOS app:** a [Tauri 2](https://tauri.app) shell around the same files. `src-tauri/src/main.rs` answers the same `/api` calls through `invoke`, keeps the Jev key in the Keychain and runs the local model server.
- **Hosted web version:** `scripts/build-web.mjs` builds the same files into `site/play/` and marks the page with
  `<meta name="tcg-build" content="web">`. With that marker `api.js` answers locally with the CPU engine and never calls a server, and
  Settings points to the macOS app for Kev and Jev. The build also bundles the modules (esbuild), the classic decks and the icons, so a
  static host gets few requests, and points the card images at the public card image CDN. The landing page is in `web/`.

One codebase, three targets: a change in `public/` reaches the dev server, the app and the hosted version on their next build.

| Path | What it does |
| --- | --- |
| `public/engine*.js` | Rules engine and card effects for each era |
| `public/ai.js` | Gary's controller: the CPU engine, and the state and questions sent to a decision model |
| `public/ui.js` | Board, hand, move list, coach, animations and Settings |
| `public/rps.js` | The anime-style Rock-Paper-Scissors stage for Dan |
| `public/i18n.js`, `public/i18n/*.js` | `t()` and every string in four languages, including the How to play pages |
| `public/api.js` | Backend calls: `fetch` with the dev server, Tauri `invoke` in the app, nothing in the hosted web build (CPU only) |
| `public/data/decks/` | One folder per deck with its `cards.json`, plus `index.json` (deck order and groups) |
| `public/vendor/` | Local copies of the icons and fonts, for offline play |
| `server.js` | Static server, engine switching and the local model process |
| `src-tauri/` | The macOS app: window without a title bar, engines, Keychain, local models, icons |
| `web/` | The landing page (four languages), `robots.txt`, `sitemap.xml`, the 404 page and the Spacefast settings (`sf.jsonc`) |
| `scripts/` | Image download and WebP conversion, the `dist/` and `site/` builds, the DMG and the app icon |
| `tests/` | Headless rules checks, prize counts, card coverage, save/restore, stalled-game and model tests |

### Adding a deck

Each deck is one file, `public/data/decks/<deck>/cards.json`. It has the deck's name, types and featured cards. Each card entry has:
- its count, stats and image;
- how each attack works (`effect`);
- any Pokémon Power or Ability (`power.kind`);
- what a Trainer does (`trainer`).

Add a folder, list it in `index.json`, run `npm run images`, then `npm test`. The coverage test reports any attack effect, Trainer or Ability that never ran.

## Contributing

Issues and pull requests are welcome: bug reports with the deck and the turn, card rules that don't work as printed, new decks and translation fixes.

- Run `npm test` before you open a pull request. Add a rule check in `tests/rules.mjs` for a card you fix or add.
- UI text goes through `t()`. Add new keys to all four files in `public/i18n/` (English, Turkish, Japanese and Spanish).
- Don't commit card images, `.env` or `decision.json`. They are git-ignored.

## Credits

- **Card data and images:** the [Pokémon TCG API](https://pokemontcg.io) dataset ([PokemonTCG/pokemon-tcg-data](https://github.com/PokemonTCG/pokemon-tcg-data)), plus four promo cards from [TCGdex](https://tcgdex.dev).
- **Decklists:** Bulbapedia, and [Coded Yellow](https://www.codedyellow.com/30th-celebration-battle-decks-espeon-umbreon/) for the 30th Celebration decks.
- **Decision models:** [Kev](https://github.com/jaredpalmer/kev) and [Laya](https://huggingface.co/convaiinnovations/laya).
- **Icons and fonts:** [Lucide](https://lucide.dev) icons (ISC), [Pokémon type icons by duiker101](https://github.com/duiker101/pokemon-type-svg-icons) (MIT), and the fonts Baloo 2, Nunito and Dela Gothic One (SIL OFL).

## License

The code is [MIT](LICENSE) licensed. See [NOTICE](NOTICE) for the third-party assets.

Pokémon, the Pokémon logo, card names, card text and card images are © Nintendo / Creatures / GAME FREAK / The Pokémon Company. This is a fan-made, non-commercial learning tool, not affiliated with or endorsed by them. The repository doesn't contain the card or logo image files (the screenshots in `docs/` show them in play). `npm run images` downloads them from the public Pokémon TCG API image service.

## Development roadmap

See the [approved stage plan and audit](docs/academy-roadmap.md) and [tournament desk](docs/tournament-desk.md).
