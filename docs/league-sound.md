# League introduction cue sheet

The trainer appears at 0 seconds. The rear, front and middle team members enter at 2, 3.6 and 5.2 seconds. Their sounds land 390 ms into each slide. A soft wash follows each entrance unless reduced motion is enabled. Supporters appear from 7 seconds, with a final lighting sweep before the handoff at 10 seconds.

| Encounter | Environment | Supporter response |
|---|---|---|
| Brock | Low stone rumble and falling gravel | Climbing gear clinks and boot impacts |
| Misty | Pool wash and bubbles | Coach whistle and diving splashes |
| Lt. Surge | Transformer hum and electrical arcs | Short group call and marching boots |
| Erika | Wind through foliage | Birdsong, chimes and light applause |
| Koga | Gusts and quick swishes | Cloth snaps, wooden impacts and smoke bursts |
| Sabrina | Resonant air and psychic swells | Ringing spoons, rising hum and breath sounds without cheering |
| Blaine | Bubbling magma and steam | Quiz buzzer, switch and hiss |
| Giovanni | Low rumble and heavy impacts | Heavy steps, closing metal door and slow applause |
| Lorelei | Icy wind and water | Skate blades and ringing ice |
| Bruno | Training hall and sparring strikes | Wooden knock and paired stomps |
| Agatha | Low spectral echoes | Lantern chain and bell |
| Lance | High wind and wing passes | Shield strikes and a roar |
| Champion Gary | Stadium applause | Camera shutters over a rising crowd |

The Effects switch controls both the ten-second venue layer and the short crowd layer. The music setting is independent. Sabrina has no audience recording. Erika and Giovanni use applause alone. Other voices and claps sit 6 to 14 dB below the foreground accents before limiting. Groups share licensed recordings with different timing, dynamics and room reflections.

Run `python3 scripts/supporter-sounds.py` from the repository root with NumPy and FFmpeg installed to regenerate the two effects layers. The game server only needs the exported MP3s.
