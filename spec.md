# Simul prototype spec

22 December 2026. **This is a plan. Nothing has been built, and most numbers are estimates or come from part datasheets.**

![Design render of the frame](images/simul-front-angle.png)

Simul is my design for smart glasses that would be a complete Linux computer, with a color display in each eye, eye tracking and hand gestures. Nothing is built yet. The keyboard would add speed and battery. I plan to test each part on a desk first, and only then build a wearable pair.

## One ecosystem

Simul is one of three projects under Thee Reality of Things, where I keep the plans for startups I hope to build. Each one should work alone, and they are designed to work together.

| Together | What it adds |
| --- | --- |
| Simul and Tetra, the keyboard | One planned cable for typing, app windows and power. Tetra brings a faster computer and a bigger battery, and Simul is its screen |
| Eyes and thumb | You look at something and a Tetra thumb key clicks it |
| Troter, the layout generator | The program that makes Tetra’s letter layout, for typing with or without the glasses. The goal is any keyboard and any language |
| The Tetra puck | The same mount holds Tetra on desk arms or thigh straps, so it can be worn with Simul |

Design rule: a choice in one product shouldn’t block another. The connector, the software and the look are decided for all of them together.

**Tetra’s computer and battery** go inside its aluminum case, with no add-on. By my estimate from the current case, a 5 mm deeper bottom holds the computer and about 5 Wh in the left half and about 7 Wh in the right. The case would grow from 10.7 to about 16 mm, and the batteries would add about 50 g in total. The case is also the computer’s heatsink, good for about 2 W without a break. The keys keep their own direct path, so typing doesn’t wait for the computer. Mounting screws must never reach the batteries.

## Targets

On their own, I want the glasses to at least match the Raven Prism on computing, 3D graphics and pixels, and to add a second eye. The picture is full color by day and turns red at night. The long-term goal is to replace a phone, so the plan includes Wi-Fi, 5G and GPS. It leaves out Bluetooth and a touchpad: you would control it with your eyes, your hands or the keyboard. Runtime may be shorter.

|  | My target | Raven Prism |
| --- | --- | --- |
| Processor | Qualcomm QCS6490, eight cores at up to 2.7 GHz | Four cores, about 1 GHz |
| Memory | 8 GB | 2 or 4 GB |
| 3D graphics | OpenGL ES 3.2, Vulkan 1.3 | OpenGL ES 2.0 only |
| Display | Both eyes | Right eye |
| Pixels per eye | 800 × 800, full color | 720 × 720 |
| View, corner to corner | 30° | 30° |
| Eye tracking | Both eyes | Yes, on its own chip |
| Hand gestures | Yes, front camera | Front camera; gestures not listed |
| Internet | Wi-Fi 6E and 5G, both off until you click something; no Bluetooth | To be checked |
| Position and motion | GPS, compass, gyroscope and accelerometer | To be checked |
| System | Debian Linux | RavenOS (Linux) |
| Battery | 2 × 500 mAh and a spare pair | Size not published; a spare pair is included |
| Weight | About 75 g for the first pair | Under 70 g |

## How it fits together

Everything needed to work alone should fit in the frame. The keyboard is optional and connects by one cable, which carries typing, app windows and power. On the glasses’ side the cable ends in a plug shaped like a battery tip and takes the left tip’s place, so the frame needs no hole for it. Files and updates come in over Wi-Fi or this cable.

```mermaid
flowchart LR
  subgraph G["Simul glasses"]
    FC["Front camera<br/>sees your hands"] --> LC["Linux computer<br/>QCS6490, 8 GB, motion sensor<br/>right front corner"]
    EC["Eye cameras<br/>one per eye, infrared light"] --> LC
    LC --> D["Two displays<br/>800 × 800 per eye<br/>full color, red at night"]
    P["Power, 5G, Wi-Fi, GPS<br/>left front corner"] --- LC
    B["Two batteries<br/>500 mAh, pull off to swap"] --> P
  end
  subgraph T["Tetra keyboard (optional)"]
    KE["Keys<br/>typing; a thumb key clicks"]
    FCM["Faster computer"]
    BB["Bigger battery"]
  end
  T ---|"one cable: typing,<br/>app windows and power"| G
```

## Smallest and fastest parts

Each part was picked for size first, then delay, then speed.

| Part | Choice | Size | Why it wins |
| --- | --- | --- | --- |
| Main chip | Qualcomm QCS6490 | 14 × 12 mm | Smaller than the RK3562 (13.9 × 13.9 mm), with eight cores instead of four and a 12 TOPS AI part instead of 1 TOPS |
| Memory and storage | One combined part (uMCP) | 13 × 11.5 mm | Replaces two parts and takes about half their area |
| Eye cameras | OmniVision OG0TC1B | 1.64 × 1.64 mm | Up to 240 pictures a second, each taken in one instant |
| Front camera | OmniVision OV9782, color | About 6.5 mm across with its lens (my estimate) | Up to 120 pictures a second, each taken in one instant |
| Display engines | Avegant AG-30L3, full color | 0.7 cc, 1.4 g each | The smallest color engine I found with 800 × 800 pixels. At night only its red light should run |
| Motion sensor | TDK ICM-45686, gyroscope and accelerometer in one | 2.5 × 3 × 0.81 mm | Under 1 mW, so it can stay on all the time |
| Wi-Fi | Qualcomm WCN6750 or WCN6856 | To be checked | The two Qualcomm lists for this chip. Both also contain Bluetooth, which gets no antenna and no software |
| GPS | u-blox MIA-M10Q | 4.5 × 4.5 × 1 mm | About 25 mW, needs no outside parts, and reads GPS, Galileo, BeiDou and GLONASS |
| Cellular | 5G RedCap: Qualcomm [Snapdragon X35](https://www.qualcomm.com/modems/products/snapdragon-x35-5g-modem-rf-system), or the QCM6490, which has a 5G modem inside | [29 × 32 × 2.4 mm](https://www.quectel.com/product/5g-redcap-rg255c-na/) as a ready-made module; to be checked as bare chips | Up to about 220 Mbit/s. The module is too big for the corner, so the parts have to go on my own board. It must support phone calls |
| Keyboard’s computer | Radxa module with Qualcomm QCS8550 | 36 × 32 mm | About half the area of the Raspberry Pi module, which would now be slower than the glasses |

The delay from moving your eyes to seeing the screen react should fall from about 60 ms to about 30 to 40 ms. For a pinch, it should fall from about 80 ms to about 45 to 50 ms. Most of the gain comes from faster cameras. These are calculations with assumed processing times, and the displays’ speed is still to be confirmed.

Over the keyboard’s cable, pictures can travel uncompressed at 90 a second. In full color that needs about 2.8 Gbit/s of the 5 Gbit/s that USB 3 offers, and avoids the delay of video compression. The signal must pass eight contacts and the hinge, which is still to be tested. If it fails there, the backup is to send only the parts of the picture that change.

A smaller black-and-white front camera exists, but my current hand tracker missed the hand in two of three black-and-white test photos and found all three in color.

## Look, hinges and battery tips

The style follows Even’s G2 and the makers of fine metal eyewear: thin metal, one clean line, no visible screws, and a hinge that is good enough to show. The arms are bare titanium strips, because the computer moved to the front corners. Size goes where nobody looks.

| Dimension | Now | Room to grow |
| --- | --- | --- |
| Depth behind the top corners | 36 mm right, 45 mm left | A few mm more; the front hides it |
| Battery tips behind the ears | 19.6 mm wide (was 15.6), for the speakers | None left: about 20 mm is the most that hair and ears hide |
| Arm height | 5 mm (was 15) | To about 7 mm |
| Arm thickness | 1.8 mm (was 7.6) | None: it shows from the front |
| Total width | 141 mm | None: 150 mm is already a large size |
| Rims | 2.2 to 3.2 mm | None: thin rims do the most for the look |

The room to grow is my design judgment, to be checked by wearing printed mock-ups.

**Eye cameras** sit inside the nose pad mounts, one per eye, and don’t show from the front.

**Front camera:** one, in the center of the bridge, looking about 20° down so it sees both hands equally well. A tiny light beside it shows when it is on. The bridge is 9 mm tall there, with a 1.5 mm bump behind it, so its fit against the brow and nose needs a check on a printed mock-up.

**Hinge:** a small titanium barrel on two pressed pins, with no screws. The middle stays open for the flat cable. No spring is needed, because the arm itself is a springy 1 mm titanium strip: by calculation it presses with about 2 N when opened 10 mm too far. The left hinge sits 9 mm further back than the right one, so the arms fold flat on each other, right arm first.

**Battery tips:** the end of each arm slides into its battery tip, where spring contacts sit deep inside. Two magnets in the tip pull on a steel collar around the arm with about 7 N. The other tip should keep the computer running during a swap.

## Fit to a relaxed eye

The display is placed around the eye at rest, not around the frame.

| Setting | Value | Why |
| --- | --- | --- |
| Waveguide to pupil | 17 mm | The distance a 30° full-color waveguide on sale is made for. It leaves about 13 mm between the lens and the eye |
| Where the picture seems to float | 2 m away | Microsoft’s advice for its HoloLens. A weak inner lens sets the focus there, and both pictures turn in by 0.9° to match |
| Picture size | 30° corner to corner, about 21.5° wide and tall | The eye turns only 11° to reach an edge, and there are 37 pixels per degree. At 2 m it looks like a 42-inch square screen |
| Height | Centered 8° below straight ahead | Close to where the eyes rest. The lens tilts with it, so it faces the eye squarely |
| Glowing area of the lens | 18.4 × 16.4 mm | The whole picture stays visible if the glasses sit up to 2.6 mm off sideways or 1.6 mm off in height |

Pupil distance moves the pictures apart or together, and nose pads in a few depths set the 17 mm. Both need the wearer’s measurements. The 8° and the pupil’s travel are my picks from normal eyewear and need a test on the face.

Why not bigger or smaller: at 50° the eye would turn 18° to reach the edges and sharpness would fall to 22 pixels per degree. At 20° text would be sharp, but little would fit.

## No flicker

Some people get headaches or eye strain from flicker, even when they can't see it. So the rule is constant light wherever possible, and very fast light where it isn't.

- **Brightness by current (DC dimming), never by blinking (PWM).** Turning the picture down lowers the current to the LEDs. They are not switched on and off to look dimmer.
- **DC dimming alone doesn't fix full color.** The planned display shows red, green and blue one after another on the same panel, so the light changes even at full brightness. That needs speed. A [2025 paper on displays for glasses](https://lcd.creol.ucf.edu/Publications/2025/AP-7-034001-2025.pdf) recommends 360 full pictures a second, which is 1,080 color flashes, to avoid color fringes when the eyes move.
- **A flicker-free mode with one color.** With only the red or only the green LED on, the light can stay on without a break. Night mode already works this way. The panel must then make its shades without blinking either, which has to be measured.
- **Goal for color:** [IEEE's advice for LED lights](https://www.lightnowblog.com/2015/08/brodrick-on-new-recommended-practice-for-led-flicker/) counts full on-off blinking as low risk from 1,250 times a second, and as having no known effect from about 3,000. It was written for room lights, not for displays in front of the eye.

Two costs: LEDs shift color slightly at low current, so each brightness step needs its own color correction. And a picture that is lit all the time smears a little when it moves.

Test: point a fast light sensor at the display at 5%, 25% and 100% brightness, in color and in one color. Pass: no blinking below 1,250 a second in color, and under 1% change in the one-color mode.

## Sound and voice

Simul is meant to play sound through bone and to pick up your voice through your nose, with ordinary microphones beside it. The arms stay as thin as before.

![Where the sound parts sit, seen from below and behind](images/simul-sound.png)

| Part | Where | Choice | Why there |
| --- | --- | --- | --- |
| Two bone speakers | In the battery tips, pressing on the bone behind each ear | A small 12.6 × 6 × 4 mm type; exact part open | The tip is already thick there and hidden by the ear. The speaker lies crosswise and the tip is 4 mm wider, so the battery stays at 500 mAh |
| Two amplifiers | On a tiny board behind each speaker | [MAX98357A](https://www.analog.com/en/products/max98357a.html), 1.3 × 1.4 mm | It takes digital sound and draws its power straight from the tip’s own battery |
| Voice sensor | Inside one nose pad, in soft silicone | [Syntiant V2S200D](https://www.mouser.in/new/knowles/knowles-v2s200d-vibration-sensor/), 3.3 × 2.3 × 0.9 mm | It feels your voice through the nose and ignores most noise around you. Sony’s research lab put [the same sensor in a nose pad](https://arxiv.org/abs/2603.10324) |
| Two microphones | In the bridge, each behind a 0.8 mm hole | Any 3.5 × 2.65 × 1 mm digital type | They add the clear sound that the voice sensor misses |

**How loud it can get is the open question.** Google Glass had its bone speaker in this same place, and [Consumer Reports](https://www.consumerreports.org/cro/magazine/2014/10/what-you-need-to-know-about-google-glass/index.htm) found it fine for calls in a quiet place but hard to hear in noise. By my estimate a speaker this small can carry speech from about 500 Hz up, at the loudness of normal conversation. There would be almost no bass, so music will sound thin.

**The backup spot is right in front of the ear.** One [study of 21 people](https://pmc.ncbi.nlm.nih.gov/articles/PMC10126703/) found it 15 to 35 dB more sensitive than behind the ear, which is a lot. It would need a small pad hanging below each arm, where people can see it. That is why both spots get tested before any part is chosen.

- **Vibration:** each speaker sits in a soft pad that stands 1 mm proud, so it should shake the bone more than the frame. A shaking frame could blur the picture and the eye cameras, and the voice sensor would hear it as an echo. Software has to remove what is left.
- **Contacts:** the sound signal uses three of the eight contacts in each tip. With Tetra’s cable in the left tip’s place, only the right speaker plays, unless the plug gets a speaker of its own.
- **Power:** I set a limit of 0.1 W for sound. That would take simple reading from about 3.5 to 3.2 hours while it plays.

## Radios, GPS and motion sensing

**GPS** only listens to satellites, so it needs no cellular. Maps are saved ahead over Wi-Fi, and an app such as Organic Maps can then search and give directions with no connection. A compass shows which way you face when you stand still. The magnets in the battery tips may disturb it, so that needs a test.

**Wi-Fi** brings in videos, books, maps and updates, which are saved for later. Metal blocks radio waves, so the left corner has a flush plastic window on its outer side, facing away from the head, with the Wi-Fi and GPS antennas behind it. The 5G antenna needs a second window that faces forward, with the shield behind it. That one isn’t in the 3D frame yet.

**5G** covers texts, calls, messages, social platforms, live maps and video away from Wi-Fi. It is off until you click something, loads all of it, and turns off again. [How it is kept away from the head](#5g-in-the-glasses-shielded-from-the-head) is below. While it is off, nobody can call you. How it could check for calls with very little radio is still open.

## 5G in the glasses, shielded from the head

This is for as long as Una doesn’t exist. It is the version I want to try first, so the glasses work by themselves.

- **Modem:** 5G RedCap, a smaller and slower kind of 5G made for watches and glasses, up to about 220 Mbit/s. Ready-made modules are about 29 × 32 × 2.4 mm, too big for the corner, so the chip would go on my own board. The other route is the QCM6490, the version of the main chip with a 5G modem inside.
- **Place:** the front corner, with the antenna facing forward behind a plastic window. It is the farthest spot from the head.
- **Shield:** a thin copper layer behind the antenna, between it and the face. Copper and aluminum both block these waves almost completely, so the size and position of the shield matter more than the metal.
- **Bands:** only the middle 5G bands (2.5 to 3.7 GHz). The low bands have waves about 40 cm long, which wrap around a shield this small.
- **Use:** off until you click something, then off again.

**Decided on 23 December:** the antenna goes in the front corner with the shield, the spot with the lowest result in the model below. The modem should prefer the bands around 3.5 GHz, which did best, and use 2.5 GHz only when there is nothing else.

My first computer model, share of the sent power that ends up in the head:

| Antenna | 2.6 GHz | 3.5 GHz |
|---|---|---|
| Side arm, no shield | 54% | 43% |
| Front corner, no shield | 33% | 26% |
| **Front corner with shield** | **14%** | **9%** |

The part that gets deeper than about 12 mm drops to around 2% at 2.6 GHz and 1% at 3.5 GHz. The model is simple: an oval head of one material, a plain antenna and no frame. On a reference case its hottest spot came out about 1.5 times too high, and its low-band results were not reliable, so they are left out.

Two problems showed up. A shield 5 mm behind the antenna makes the antenna much harder to drive, so it needs a special shape. At 2.6 GHz the hottest spot on the skin got stronger, although the total fell. The legal limit is about that hottest spot, so the transmit power probably has to be capped.

## Una, the robot

**This is an idea. Nothing is designed yet.** Una would be a small robot that follows you through the day. It would carry the 5G and Wi-Fi, and pass data to Simul with infrared light. On a video call, Una would be the camera that shows you.

| What it would change | Why it matters |
| --- | --- |
| No 5G or strong Wi-Fi transmitter on the head | The legal limit for a radio this close to the head is the hardest one in this plan to meet. Una takes it away |
| Less heat and battery use in the glasses | I estimated 0.6 to 2 W for sending on 4G, and expect 5G to be in the same range while it sends, against 2.7 W for everything else at full power |
| A freer left corner | The modem, its amplifier and the antenna window could go. GPS can stay, because it only listens |
| Video calls that show your face | Cameras on glasses can’t see the person wearing them |

**The light link exists.** A ready-made infrared module, pureLiFi’s [Light Antenna ONE](https://www.cnx-software.com/2023/07/14/lifi-802-11bb-wifi-standard-uses-light-for-in-room-data-transmission-up-to-224gb-s/), sends over 1 Gbit/s at 20 cm to 3 m, inside a 24° cone. Una would have to stay within about 3 m and aim at you. Simul would need light sensors on the front and on the battery tips, so the link holds when Una is behind you.

**Handing over a wing.** For anything big, Una could take one of Simul’s battery tips, fill it with downloads and charge it at the same time, then hand it back. The other tip keeps the glasses running meanwhile. Each tip would need a storage chip, and its eight contacts can already carry a fast USB signal. At 100 MB a second, a 2 GB film takes about 20 seconds. Una would also carry charged spare tips, which fixes Simul’s short battery life. It doesn’t replace the infrared link for calls, messages or live maps, but it means that link can be slow and simple.

**Following robots exist too.** [Beni](https://www.hackster.io/news/this-camera-robot-follows-you-anywhere-to-get-the-perfect-shot-d07ffd7c231e), a camera robot of about 1.8 kg, follows people and climbs stairs for an expected $799. It runs for about 1.5 hours on a battery.

**Training it.** Much of this is open. [MuJoCo Playground](https://arxiv.org/html/2502.08844v1) trains robots to walk in simulation and is fully open source. Following one person through a crowd is still research: [Follow-Bench 2.0](https://arxiv.org/pdf/2611.32579), from November 2026, tests exactly that, and says the main models for it don’t release everything needed to retrain them. Una would run its models on board, and use the internet only for the harder thinking.

What is hard:

- **All day.** A battery that lasts 1.5 hours has to last 12, or be swapped or charged many times.
- **Getting everywhere you go.** Una could ride in a car, if it can hop in. In a thick crowd it can be stepped on or lose sight of you. Escalators, heavy rain and shops that don’t allow it stay open.
- **Sunlight and blocked views.** Bright sun drowns infrared light, and a coat or another person can block it.
- **Emergency calls.** They can’t depend on a robot being nearby.
- **Eye safety.** The infrared light points at a face, so it has to stay within published limits.
- **Privacy.** A camera that follows you also films everyone around you. It needs a clear light, and a way to cover it.
- **Camera height.** A robot on the floor looks up your nose. It needs a mast, or a table to stand on.

**A backup for when Una stays behind** is a core that comes out. It would hold the radios, the infrared link and a battery, about the size of a pocket battery pack. It would ride in Una, and clip to the outside of a jacket or bag, or to Tetra, when Una has to stay behind. It can’t go inside a pocket, because infrared doesn’t pass through cloth. It could also be built and tested long before the robot.

**A backup radio is still open.** Live apps such as Instagram stop when the infrared link is blocked. Two ways to close the gaps: Tetra’s cable, or a weak short-range radio in the glasses that only reaches Una and only turns on when the light is blocked. It could run at around 1 mW, against up to about 200 mW for 4G or 5G.

**Radio in short bursts.** The backup radio would load as much as it can at full speed, then switch off until more is needed. At 100 Mbit/s, ten minutes of video at 2.5 Mbit/s loads in about 15 seconds, so the radio is on 2.5% of the time. A tap that needs something new switches it on for a moment. Una stays online and collects what comes in between bursts. Calls can’t load ahead, so they go over infrared first.

Suggested order of work:

1. Hand over a battery tip with a storage chip in it, and time a download. Then test the infrared link on a desk. Pass: 20 Mbit/s at 3 m, indoors and in sunlight, with no gap longer than a second while the head turns.
2. Build the core and wear it clipped on for a week.
3. Try the idea with a following robot from a shop.
4. Only then design Una.

**Once Una works,** the cellular moves out of the glasses and into Una. Simul then keeps only a weak short-range Wi-Fi radio that reaches Una. It is off, turns on when you click something, loads all of it, and turns off again. There is no Bluetooth.

## Replacing a phone

| Phone job | Status |
| --- | --- |
| Internet, maps, texts, social platforms | Covered by 5G, Wi-Fi and GPS |
| Calls, voice notes, video sound | Speakers and microphones are in the design, untested. Without Bluetooth it can’t use wireless earbuds |
| Emergency calls | Not assured until the modem and the carrier both support voice calls |
| Android apps | Many run on Linux through Waydroid, but it can’t reach the GPS directly |
| Banking apps and tap to pay | Banking apps often refuse to run there, and there is no payment chip |
| A full day of battery | About 2.5 hours of light use spread over a day, or nearly 6 with one spare pair of tips (my estimate) |

Keep a phone until calls, emergency calls and battery life have all been tested.

**The motion sensor** sits in the right corner, which is rigid with both displays and the front camera. It lets the picture hold still in the room when the head turns: at a quick turn, a 35 ms camera delay alone would leave the picture about 7° behind. It also separates head movement from eye and hand movement, and can switch the display and cameras off when Simul is put down.

## Parts and buying order

Round 1 costs under $400 and answers the software questions. The displays wait for Vuzix’s reply and a passed eye-tracking test.

| Round | Part | For | Price | Check before buying |
| --- | --- | --- | --- | --- |
| 1 | Arducam B0385 color USB camera, with the same sensor I plan to use | Hand gesture test | $60 | Its lens can be refocused by hand to arm’s length |
| 1 | [Infrared eye camera](https://www.jeoresearch.com/eyecameras.html): GC0308, or the better JEOresearch V01 | Eye tracking test | $17 or $48 | The $17 one needs two small changes, including added infrared light |
| 1 | [Radxa Dragon Q6A](https://docs.radxa.com/en/dragon/q6a) test board with 8 GB, or 6 GB if that is what is in stock | Runs everything on the real chip | $150 to $250 | In stock; a reviewer says the AI part so far works only with Radxa’s own Linux |
| 1 | Two [bone transducers](https://www.adafruit.com/product/1674), larger than the final part | Behind the ear or in front of it? | $9 each | Needs any small amplifier. Start at low volume |
| 2 | Display module, one eye: [1280 × 720, 30°](https://www.displaymodule.com/products/ar-module-arm-101) | Is text sharp and bright enough? | From $999 | Size, weight, video input, two-eye kit price |
| 2, instead | Vuzix and Avegant two-eye test unit | Both eyes, already aligned | Not known; email sent December 22 | Sells to a small company? |
| 3 | Custom boards, batteries, frame parts | First wearable pair | $2,000 to $5,000 (my estimate) | Rounds 1 and 2 passed |

## Power and weight

Expect about 1.4 hours with everything running. A simple screen of text, with the front camera off and the chip mostly idle, could reach about 3.5 hours in color and about 4 hours in red. The computer uses more than half the power; the second display costs about 6% of the runtime. The 1.5 W for the computer is a limit I set, not a measurement. If it needs 2 W, the full-power runtime drops to about 1.1 hours.

At full power, GPS and light Wi-Fi use cost only a few minutes. Steady 4G use would have cut 1.4 hours to about 1.1 with a good signal and about 45 minutes with a weak one. 5G in short bursts should cost much less than that, but I haven’t worked it out yet. These figures are my estimates.

| Part | Power | Weight |
| --- | --- | --- |
| Computer board | 1.50 W | 2 g |
| Two displays | 0.30 W | 15 g |
| Eye cameras and infrared lights | 0.12 W | 1 g |
| Front camera | 0.16 W | 1 g |
| Eye and hand software | 0.30 W | none |
| GPS on, Wi-Fi and 5G off (5G adds perhaps 0.6 to 2 W while it sends) | 0.03 W | 1 g |
| Losses in the power board | 0.32 W | 1 g |
| Speakers and microphones, while in use | 0.10 W more | 5 g |
| Two 500 mAh batteries | supply 3.7 Wh | 19 g |
| Frame, hinges, magnets, wiring | none | 30 g |
| **Total** | **2.7 W**, or 2.8 W with sound | **75 g** |

On the keyboard’s cable, Tetra’s planned battery of about 11.6 Wh would run the glasses for about 4 hours at full power, or nearly 9 hours of light use, if Tetra’s own computer is off. Switching off the display when you look away and the front camera when no hand is raised should stretch both figures.

The first 3D frame ([files](frame/)) comes to 69 g before wiring and glue, with roughly 40% resting on the nose. Its arms fold. Both displays sit in the front, so folding shouldn’t move one picture against the other.

## Tests

Each test has a pass mark. The marks are my starting picks and can change once I have real scores.

- [ ] **Hand gestures**

  Pick 20 squares by looking and pinching. Pass: 19 of 20 right first time, and no false press in 10 minutes of normal hand movement.
- [ ] **Eye tracking**

  Calibrate, then look at new points. Pass: average error of 1.5° or less, and still under 2° after 10 minutes of moving the head.
- [ ] **Real chip**

  Run the display, both trackers and a 3D app together on the QCS6490 board. Pass: 120 pictures a second for the eyes and 60 for the hand, under 50 ms from a pinch to the screen, and no more than 1.5 W for the chip and its memory.
- [ ] **One display**

  Read a terminal indoors and in outdoor shade. Pass: 20 minutes of reading without strain.
- [ ] **Sound**

  Hold a bone speaker behind the ear, then in front of it, with about 2 N. Pass: every word of a call understood in a quiet room, 9 of 10 beside a busy street, and nothing understood by someone 1 m away.
- [ ] **Voice**

  Talk through the nose sensor and one microphone with the speakers playing. Pass: 19 of 20 commands right beside a busy street, and no echo for the other person.
- [ ] **Two displays**

  Mount both on a stiff bar. Pass: one clear picture, no double vision, and no strain after 30 minutes.
- [ ] **Hinge and battery tips**

  Pass: 10,000 folds with the cable inside and no break, 1,000 battery swaps, and no restart during a swap.
- [ ] **Wearable pair**

  Pass: an hour on the face, no part touching skin above a comfortable temperature, and every test above repeated.

## Risks and open questions

The glasses slipping on the nose is the biggest threat to eye tracking. In my simulated eye, a slip of about 0.35 mm moved the gaze point by 2°, and hits on 2° buttons fell from 20 of 20 to 3 of 20. A one-second re-center brought them back to 20.

- **Slip:** a snug nose fit, plus two infrared reflections per eye so the software can correct itself.
- **Eye safety:** infrared light must stay within the published eye-exposure limits. A specialist should check it before anyone wears it for long.
- **Heat:** 2.7 W in the front of the glasses. By my estimate the metal front can shed about 2.1 W while staying 18 °C above the room, so full power can’t run without a break. The old thick arm could shed only about 1 W, which is one reason the computer moved. A complete QCS6490 test board draws about 10 W at full speed, so the glasses must limit the chip and leave long, heavy work to the keyboard. Plastic covers sit on the skin side.
- **Radio exposure:** a 4G or 5G antenna this close to the head is the hardest legal limit to meet. The US limit is 1.6 W/kg, and a [study of 4G glasses](https://repository.lboro.ac.uk/articles/journal_contribution/Dual-band_4G_eyewear_antenna_and_SAR_implications/9572519) went over the limits unless transmit power was lowered. An antenna specialist should design this part, and a test lab must measure it before anyone sells it.
- **Approvals:** glasses with my own radio layout need radio certification and carrier approval before sale. Ready-made, certified modules avoid much of that for the desk tests.
- **Alignment:** two separate display modules must stay parallel. An aligned pair from Vuzix would remove most of this risk.
- **Computer shape:** the tightest part of the design. Ready-made QCS6490 modules are 42 × 36 mm. Mine must fit the right front corner on a 28.6 × 12.6 mm board with parts on both sides, about half the area of that module, and chip pads only 0.35 mm apart. A specialist should check that it fits before I settle the frame. If it doesn’t, the right corner has to grow.
- **Patents:** Raven calls its magnetic, swappable battery tips patent-pending, Even patented its screwless hinge, others hold patents on cables through hinges, and Google has patents on glasses with a [bone speaker behind the ear](https://patents.google.com/patent/US9031273). A patent attorney should check my versions before I sell any.
- **Batteries:** use cells with built-in protection, and charge only while someone is there during testing. A loose tip’s contacts must stay switched off until it is plugged in. Its magnets must be glued in for good, because swallowed magnets are dangerous, and kept away from pacemakers.

Still open:

- [ ] Vuzix: test units, price, video input, pictures per second, room for eye cameras
- [ ] The wearer’s distance between pupils, head width at the temples, and prescription if any
- [ ] Same picture in both eyes at first, or real 3D from the start?
- [ ] Are the bone speakers behind the ear loud enough, or do they have to go in front of it?
- [ ] Does Una take over 5G, so it can leave the glasses?
- [ ] Which antenna shape still works with a shield 5 mm behind it?
- [ ] How do calls reach you while the 5G is off?
- [ ] Which 5G modem supports normal and emergency calls on US carriers?
- [ ] Is one eye camera enough? Both eyes point the same way, so one should do for picking things on a screen. The second helps only with judging distance, or as a backup.
- [ ] Can Vuzix or DigiLens set the picture 2 m away and 8° down, and run red alone at night?
- [ ] Can I buy the combined memory part, and the Qualcomm chip with its power chips, in small numbers?
- [ ] How does the chip’s single video link feed two displays?
- [ ] Avegant: how many color flashes a second, can the LEDs be dimmed by current, and does the panel make shades by blinking?

## Sources

- Raven Prism: [developer page](https://raven.computer/developer), [software notes](https://github.com/RavenResonance/raven-framework), [weight and processor](https://itsfoss.com/news/raven-prism-linux-smart-glass/)
- QCS6490: [Qualcomm brief](https://docs.qualcomm.com/doc/87-28733-1/87-28733-1_REV_F_QUALCOMM_QCS6490_QCM6490_Processors_Product_Brief.pdf), [speed test](https://sbcwiki.com/news/articles/radxa-dragon-q6a-full-review), [power test](https://interfacinglinux.com/2025/10/27/dragon-q6a-8-cores-of-qualcomm), [ready-made module](https://radxa.com/products/rcore/rcore-q6490/)
- Displays: [1280 × 720 module](https://www.displaymodule.com/products/ar-module-arm-101), [Avegant engine](https://avegant.com/light-engines-for-ar-glasses/), [Avegant and Vuzix two-eye design](https://www.prnewswire.com/news-releases/avegant-and-vuzix-announce-new-lightweight-binocular-ar-reference-design-302653483.html)
- Eye tracking: [low-cost cameras](https://www.jeoresearch.com/eyecameras.html), [camera power and infrared levels](https://arxiv.org/html/2606.03774)
- Style, hinges and fit: [Even G2](https://www.evenrealities.com/smart-glasses), [Raven’s eye camera](https://www.techsponential.com/reports/awe2026), [Raven’s battery tips](https://www.auganix.org/ar-news-raven-resonance-raven-prism-pre-orders/), [Lindberg](https://wallpaper.com/fashion-beauty/the-timeless-design-behind-lindberg-eyewear), [Mykita](https://mykita.com/en/the-design), [30° color waveguide](https://www.digilens.com/wp-content/uploads/2025/07/DL-Crystal30-G4-v2.35.pdf), [Microsoft’s comfort advice](https://learn.microsoft.com/windows/mixed-reality/comfort), [red displays at night](https://www.cs.ubc.ca/labs/imager/tr/2009/Mantiuk_Night_Viewing)
- Cameras: [eye sensor](https://ovt.com/wp-content/uploads/2024/07/OG0TC1B-PB-v1.0-WEB.pdf), [front sensor](https://www.ovt.com/sensors/OV9782), [front test camera](https://www.arducam.com/product/120fps-global-shutter-color-usb-camera-board-1mp-ov9782-uvc-webcam-module-with-low-distortion-m12-lens-without-microphones-for-computer-laptop-android-device-and-raspberry-pi-arducam/)
- Memory and keyboard computer: [combined memory part](https://news.samsung.com/us/?p=46112), [QCS8550 module](https://radxa.com/products/rcore/rcore-q8550/)
- Sound: [behind the ear against in front of it](https://pmc.ncbi.nlm.nih.gov/articles/PMC10126703/), [temple, bone behind the ear and jaw joint compared](https://pmc.ncbi.nlm.nih.gov/articles/PMC9537495), [voice sensor in a nose pad](https://arxiv.org/abs/2603.10324)
- Una: [infrared module](https://www.cnx-software.com/2023/07/14/lifi-802-11bb-wifi-standard-uses-light-for-in-room-data-transmission-up-to-224gb-s/), [Beni’s battery life](https://newatlas.com/consumer-tech/mondo-beni-robot-action-cam/)
- Hand tracking: [Google MediaPipe](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker)
- Radios and motion: [QCS6490 radio parts](https://www.qualcomm.com/products/internet-of-things/qcs6490), [GPS chip](https://www.mouser.com/datasheet/2/1025/MIA_M10_ProductSummary_UBX_21008851-3132759.pdf), [Organic Maps](https://organicmaps.app/), [motion sensor](https://invensense.tdk.com/?p=18248). Power, weight and slip figures are my own estimates and simulations.
