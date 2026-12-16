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

Second pass (Arjun 16 Dec): camera closer and lower, him square to it; a dark stone ledge, no meadow (flowers, sheep);
no battle ring on the home captain (`ringFor`: demo); eclipse closer (the Moon a halo behind his head); spotlight tighter.
Per-champion stances (`HOME_POSE` in app/home.js, poses in config/poses.js), each with a flourish every 6–9 s:
Titus `crossArms` (arms crossed by pointing the arm bones, the pose's `aim`, in a frame turned with his hips (`aimYaw`) so the forearms land on his chest and not inside it; hands and toes, which have no bone after them, aimed along their own length; sword and shield put away via `hide`) and a slow nod; Hrolf `hornHold`
(horn at his side, belly out) and a long swig. Others `proud` for now. To make `hide` work, a champion's hand
pieces are no longer folded into his batched mesh (render/heroload.js: `noFold`; a few more draws per champion).

Next (fresh chat): Devi bow on her shoulder, hand on hip, checks an arrow; Sigrun leans on her axe, spins it onto her
shoulder; Otho inspects his hand ballista. No mounts on the home. Rest of the game keeps the old look for now.
