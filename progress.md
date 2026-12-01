Original prompt: Fix Sproutfall Garden fix2 by showing the watering can in FESTIVAL mode and replacing fake screenshot state with a deterministic real-rule autopilot, then recapture screenshots, regenerate the dossier, commit, and push.

Completed
- Moved deterministic shot setup into game/src/shots.js and drove it through the real tool, economy, harvest, and day handlers.
- Enabled the watering can in every render mode.
- Captured and visually inspected all four required screenshots twice with matching bytes.
- Verified normal keyboard and pointer gameplay, generated out/dossier.json, and matched all dossier image hashes.

Final visual review
- Added deterministic fixed simulation steps around sleep and final tool use so old particles expire and the real watering splash spreads visibly before the scene freezes.
- The title preview now starts a fresh normal run when Space or a click is used.

TODO
- Coordinator must perform independent re-verification and submit to make.fun if approved.
