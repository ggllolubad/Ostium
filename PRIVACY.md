# Ostium Privacy Policy

Effective: 26 December 2026

Ostium is made by Grey Lantern Productions, a one-person studio in Washington State, USA ("we"). This policy covers the Ostium game on Windows, macOS and in the browser.

## Summary

- No account, no ads, no in-game purchases, and we do not sell or share personal information for advertising.
- The game does not currently send us any play data.
- Your saves stay on your computer (in the browser demo, in your browser's storage).

## What stays on your device

Saves, settings and play-data records are stored in:

- Windows: `%USERPROFILE%\Saved Games\Ostium`
- macOS: `~/Library/Application Support/Ostium`
- Browser demo: your browser's site storage

You can delete them at any time. Deleting the save folder also deletes your progress.

## Play data

**What is recorded.** While "Share anonymous play data" is on in Settings (it is on by default), downloaded and browser builds record:

- a random player ID made by the game, and a random ID for each record
- the game build, operating system name, whether it is the browser or demo version, and where the copy came from (itch.io or GitHub)
- for each play session: start time, length, active and idle time, the game screens visited and time spent on each, how many times the game has been launched, whether it was the first launch, how the session ended, and in-game events such as leaving a lesson
- for each descent: the world, difficulty and options chosen, the number of co-op players, the heroes and their decks, cards offered, taken, upgraded, removed and unlocked, fight results, and the outcome

The records contain no names, email addresses, chat or save files. The player ID is a pseudonym: it links records from one installation to each other.

**Sending.** No server is set up to receive these records, so they stay on your device (at most 200 waiting records). If we turn sending on, finished records, including ones already waiting, will be sent through a relay running on Cloudflare and stored in a private GitHub repository. Cloudflare will process your IP address to deliver the request. We will use the records only to balance and improve the game, and keep them for no longer than 24 months. We will update this policy before sending starts.

**Your choice.** Turn off "Share anonymous play data" in Settings. Nothing further is recorded or sent. Records already on your device stay there until you delete the `playdata` folder.

## Connections the game makes

- **Update check.** Downloaded builds ask GitHub at launch whether a newer build exists. GitHub receives your IP address and ordinary request details.
- **Co-op.** Co-op connects players directly to each other. The host and guests can see each other's IP address and chosen player name, and game actions travel between their computers. Play only with people you trust. These connections do not pass through a server of ours.
- **Links.** Buttons that open Discord, itch.io or GitHub take you to services with their own privacy policies.

## Services run by others

[itch.io](https://itch.io/docs/legal/privacy-policy) (downloads and the browser demo), [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [Discord](https://discord.com/privacy) collect information under their own policies. If you post a comment, bug report or suggestion on one of them, we can read it and use it to improve the game.

## Children

Ostium is not directed at children under 13, and we do not knowingly collect personal information from them. A parent or guardian who believes a child has sent us information can contact us to have it deleted.

## Your rights

Depending on where you live, you may have the right to see, correct, delete or object to the use of information about you. Contact us, and include the `player_id` from your settings file if the request concerns play data. Without that ID we cannot tell which records are yours.

## Changes and contact

We will post changes here with a new effective date. Contact us through the [Ostium Discord](https://discord.gg/xHvkPQNhpN).
