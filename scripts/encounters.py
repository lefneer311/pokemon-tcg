"""Original encounter scores. Each phrase spans two bars, dots are rests.
Digits index the current chord ladder, with 0 a fifth below its root.
The kick grid and the lead durations use sixteenth notes.
"""
charts = {
    'glacier': (132,'bell','Dm7 Am7 Bb Gm7 Dm7 C F A7 Gm7 Dm7 Eb Bb Gm7 C Dm7 A7',
        [0,6,8,13], [3,1,4,4,2,2, 6,2,4,4],
        '5423453123 453254213. 5423565435 345342310. 3523456243 543214352. 5423564532 321234210.'),
    'iron': (154,'reed','Em Em C D Em G Am B7 C D Bm Em Am G C B7',
        [0,2,5,8,10,13], [2,2,3,1,4,4, 3,1,2,2,8],
        '10132310321 1013254321. 10132314543 32102312321 35432341325 4321032143. 10132543564 31232103210'),
    'willow': (115,'void','Cm Cm Fm G7 Cm B Gm Bb Fm Cm Am B7 Cm Fm D G7',
        [0,3,9,14], [3,3,2,6,2, 4,2,2,6,2],
        '4.31203210 3.2145321. 4.31205432 523120134. 64532543.2 43521302.1 4.31205453 24321012.0'),
    'wyrm': (166,'strings','Bm A G D Em Bm G Fs7 D A Bm G Em G A Fs7',
        [0,3,6,8,10,12], [4,3,1,6,2, 2,2,4,4,4],
        '1345354323 243213421. 1345356453 4321032101 5356453243 423543210. 1345356543 323432101.'),
    'laurel': (150,'brass','Dmaj A Bm G Dmaj Em G A7 Bm Fsm G Dmaj Em G A7 A7',
        [0,4,6,8,11,14], [3,1,2,2,6,2, 4,2,2,3,1,4],
        '315434235431 31543543210. 315434235654 54212343542. 645354325431 423243521023 315436545654 54213432103.'),
    'faultline': (112,'brass','Dm Dm Bb Gm Dm F C A7 Bb F Gm Dm Eb Bb A7 A7',
        [0,3,8,10], [6,2,3,1,4, 4,4,2,6],
        '113021132 324312310 113254321 24352.321 535434532 234523410 314323453 21234320.'),
    'ripples': (138,'mallet','Gmaj Am7 Bm Em7 Cmaj D Gmaj D Em7 Bm Cmaj Am7 Gmaj Cmaj Am7 D7',
        [0,6,10], [2,2,4,3,3,2, 6,2,4,4],
        '2345324231 345654532. 1345356323 5432321.32 6534345231 235432432. 2345356543 432312342.'),
    'breaker': (156,'pulse','Em C Em B7 Em Am C D Am C B7 Em G D C B7',
        [0,4,7,8,12],[3,1,2,2,3,1,4, 3,3,2,4,4],
        '14132.141323 141354324310 14132.145453 23214534321. 34543.254321 43210.12432. 141354365453 31321324321.'),
    'petals': (124,'flute','Fmaj Cmaj Dm7 Am7 Bb F Gm7 C7 Dm7 Bb Gm7 Am7 Bb C7 Fmaj C7',
        [0,7,10],[4,2,2,6,2, 3,1,4,8],
        '324532341 234325432 324565432 13243432. 543236543 432134532 354565432 32102342.'),
    'smoke': (144,'reed','Am Am G Em Am Bb Am E7 Dm Am Bb G Em F Am E7',
        [0,5,11],[2,1,1,4,2,6, 2,2,3,1,6,2],
        '.123021.3210 .1234232432. .12302543210 31234.23102. 54323.432123 .2343254321. .12342543453 2101232.321.'),
    'parallax': (119,'glass','C#m Am C#m Fsm Dmaj Am C#m B Fsm Em Am G C#m Dmaj Fsm C#m',
        [0,6,9,14],[3,3,3,3,4, 2,4,2,8],
        '153245312 25314321. 153246354 421352310 514235432 31245312. 153246534 24315321.'),
    'caldera': (164,'brass','Gm Eb F D7 Gm Gm Cm F Bb F Eb D7 Cm Gm D7 D7',
        [0,2,6,8,12],[2,2,2,4,2,4, 2,2,2,4,2,4],
        '123432234543 32101234543. 123435456543 32123432.210 535432432343 65432543210. 123434345654 54321321432.'),
    'bedrock': (104,'reed','Cm Gm Cm Bb Cm Fm G7 G7 Eb Bb Fm Cm D G7 Cm G7',
        [0,3,7,10,14],[5,1,2,4,4, 6,2,2,2,4],
        '3101321032 310134321. 3101354234 432103210. 5643542354 532434321. 3101345321 231023120.'),
    'thunderhead': (172,'spark','Bm G D Fs7 Bm Em G A D Em Bm G Em Fs7 Bm Fs7',
        [0,4,6,8,11,14],[1,1,2,3,1,2,2,4, 4,2,2,4,4],
        '1345413254321 134541326543. 1345413254356 543231024321. 6543543254323 234534213421. 1345413265435 432143213210.'),
    'whiteout': (90,'bell','Dm9 Bb F C Am7 Dm9 Bb C Gm7 Am7 Dm9 C Bb Gm7 A7 A7',
        [0,10],[8,3,1,4, 4,2,2,6,2],
        '543213452 43253432. 543215654 32342342. 645354323 45322341. 543215653 43213210.'),
    'sunfall': (148,'strings','Am F C G Am Dm F E7 C G Dm Am F G Am E7',
        [0,3,6,8,11],[4,4,6,2, 2,2,4,3,1,4],
        '1354565432 432123432. 1354565345 321234321. 6543454323 543234532. 1354565654 432123420.'),
    'singularity': (128,'void','Fsm D Fsm C#7 Gmaj Em Fsm C#7 D Am Cm G7 Fsm Gmaj C#7 C#7',
        [0,7,9,15],[7,1,4,2,2, 3,1,6,2,4],
        '10432103.2 104321045. 5043210321 23432101.2 6453254312 51432543.2 1043254654 32102104.0'),
}

def score(name, roots):
    bpm, voice, sequence, _, rhythm, lines = charts[name]
    chords = sequence.split()
    phrases = []
    for bar, line in enumerate(lines.split()):
        step = 0
        phrase = []
        for digit, duration in zip(line, rhythm, strict=True):
            chord = chords[2*bar + step//16]
            root = chord[:2] if chord[1:2] in ('s','#','b') else chord[0]
            third = 3 if chord[len(root):].startswith('m') and 'maj' not in chord else 4
            ladder = [-5,0,third,7,12,12+third,19]
            pitch = roots[root] + 24
            phrase.append('-' if digit=='.' else str(pitch+ladder[int(digit)]))
            step += duration
        phrases.append(' '.join(phrase))
    return bpm, voice, sequence, rhythm, phrases
