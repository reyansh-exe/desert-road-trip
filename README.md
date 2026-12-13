# Desert Road Trip

Hey I'm Reyansh! This is **Desert Road Trip**, a browser-based endless driving arcade game I built where you dodge desert rocks and oncoming traffic while grabbing random power-ups to survive as long as possible.I think i make it littel harder :D

**Play the Live Game at :** https://reyansh-exe.github.io/desert-road-trip/

## Features & Gameplay
- **Endless Highway Survival:** Steer across a 2-lane desert road as speed and traffic get harder over time.
- **Changing Biomes:** The environment changes every 30 points between **Golden Desert**, **Red Canyon**, and **Night Oasis**.
- **Smart Traffic:** Other cars change lanes and try to dodge if you get too close.
- **8 Random Power-Ups:**
  - **Turbo (Lightning):** Speeds up the Road makeing you go faster and making it even harder :).
  - **Blaster (Blue Gun):** a cannon on your car that auto-fires bullets to destroy rocks and traffic (Its crazy).
  - **Shield:** Protects you with a glowing bubble that smashes right through obstacles.
  - **Slow (Clock):** Slows down rocks and traffic so you can weave through tight spots.
  - **Pal (Companion):** Spawns a little useless buddy next to your car(cuz why not).
  - **Crazy:** Trippy color filter + invincibility through obstacles.
  - **Savage:** Rapid-fire blaster + invincibility mode ( its Over powered and over kill at the same time :D).
  - **Bottle (beer):** Blurs your vision for a few seconds as a trap pickup ( Don't drink and drive :( ).
- **High Score & Explosions:** Particle explosion effects when you crash, custom game-over messages, and saved high scores using `localStorage`.

## Controls
- **Desktop:** `A` / `D` or `Left` / `Right` Arrow keys to steer, `R` to restart after crashing.
- **Mobile / Touch:** On-screen `←`, `→`, and `Restart` buttons at the bottom.

## How I Made It
I built this in VS Code using plain **HTML5 Canvas**, **CSS**, and **vanilla JavaScript** (no game engines or external libraries), and hosted it live with **GitHub Pages**.

## Running It Locally
1. To Clone or download this repository Use this :) :-
   `git clone https://github.com/reyansh-exe/desert-road-trip.git`
2. Open the folder and double-click `index.html` to play it in Chrome, Edge, or any browser.

## What I Learned
Making this taught me how HTML5 Canvas game loops (`requestAnimationFrame`), hitbox collision math, and `localStorage` work together. I also learned how to build touch controls for mobile screens and manage Git commits in VS Code.

## NOTE 
The first two rocks don't kill (on porpous) cuz the movement some times fails and need time to claibrate :D.
