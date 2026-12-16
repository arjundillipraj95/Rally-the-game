# HOME2: the home at night under the eclipse

Status: on launch26 (16 Dec), waiting for Arjun's look. Also GODS1 (sides renamed) on launch26.

Arjun 16 Dec (option A): keep the live 3D champion, put the style guide's eclipse behind him (the Sun behind the glass
Moon, its light bursting forward as the four gods' colours), a spotlight from above like a pick, and a smug pose.

Done:
- `render/homelook.js`: the eclipse (drawn once to a canvas) on a far billboard behind him, the valley at night
  (`nightLook(1)`), a spotlight, a faint beam and a pool of light at his feet. On in `seedDemo`, off in
  `buildWorldView` (every battle), so battles never show it.
- `config/poses.js` `smug`: chin up, chest out, weight on a hip, shield lowered; held on the home captain.
- `ui/home.css` (home only): Cinzel/Inter/Cormorant (fonts in `public/fonts`), night panels with a gold line, a gold Play.
  Text from the voice guide: "The gods are bored. Go entertain them.", "Fighting tonight", "12 players. 4 gods. 0 mercy."
- Test: store/r_HOME2.mjs. crown2sim runs a full match.

Open: the rest of the game keeps the old look until each screen gets its pass. The pose is one for every champion.
