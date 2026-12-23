# Simul

*Part of [Thee Reality of Things](https://github.com/Theerealityofthings). Nothing here is for sale or built yet.*

My design for smart glasses that would be a small Linux computer by themselves: a color picture in each eye, eye tracking, and hand gestures. One day I'd like them to replace a phone.

It's also to connect people with the rest of the world. It's making it so you can use technology in a health promoting way. This form factor for technology is what I think of as the most seamless integration, while maintaining the option to separate.

**Status: an idea with a parts list and a 3D frame.** Nothing is built and no parts are bought.

![Design render from the front corner](images/simul-front-angle.png)

## What I'm aiming for

| | Plan |
|---|---|
| Computer | Qualcomm QCS6490, 8 GB of memory, Debian Linux, in the right front corner |
| Picture | 800 × 800 pixels per eye, full color, red only at night |
| Comfort | Picture 2 m away and 8° below straight ahead, where relaxed eyes tend to rest |
| Control | Look at something and pinch, or press a Tetra key. No touchpad |
| Cameras | One in the bridge for your hands, one small one per eye |
| Radios | GPS, which only listens, and a weak Wi-Fi radio that is off until you click something. 5G in the front corner, shielded from the head and also off until you click, until Una takes it over. No Bluetooth |
| Sound | Bone speakers in the battery tips, a voice sensor in a nose pad, two microphones in the bridge |
| Flicker | Brightness by current instead of blinking, plus a one-color mode with constant light. To be tested |
| Motion | Gyroscope and accelerometer in one chip |
| Batteries | Two 500 mAh tips that pull off the ends of the arms |
| Running time | Estimated 1.4 hours with everything on, about 3.5 hours of simple reading |
| Weight | Estimated 75 g |

The [full spec](spec.md) has every part, the reasons, the tests with pass marks, the risks and the sources.

## Pictures

| | |
|---|---|
| ![From the front](images/simul-front.png) | ![From behind](images/simul-back.png) |
| The camera sits in the bridge, with a small light that shows when it is on | From behind. The square on each lens is where the picture would appear |
| ![From the side](images/simul-side.png) | ![From above](images/simul-top.png) |
| The arms are thin metal strips; the electronics sit in the front corners | From above. The two hinges are offset so the arms can fold flat |
| ![Folded](images/simul-folded.png) | ![Battery tip sliding off](images/simul-battery-tip.png) |
| Folded, right arm first | A battery tip sliding off its arm |

![Where the sound parts sit](images/simul-sound.png)

These are renders of a 3D model, not photos. The [first version](images/first-frame-idea.png) had thick arms with the computer inside. Moving it to the front corners let the arms shrink from 15 to 5 mm tall.

## Una, the robot

An idea I want to test: a small robot named Una that follows you, carries the cellular and Wi-Fi, and sends data to the glasses with infrared light. No transmitter would sit on your head, and Una could be the camera for video calls. The [spec](spec.md#una-the-robot) has what exists already, what is hard and the first test.

## Keeping the radio away from your head

The 5G is off until you click something. Its antenna sits in the front corner, the farthest spot from the head, with a thin copper shield behind it. In my first simple computer model, that cut the share of the signal that ends up in the head from about 26% to 9% at 3.5 GHz. It isn't measured on anything real yet. The [spec](spec.md#5g-in-the-glasses-shielded-from-the-head) has the details and what is still hard.

## What I know is hard

- **Slipping.** In my simulation, a slip of a third of a millimeter on the nose moved the gaze point by 2°. That is enough to miss a button.
- **Heat.** Full power is about 2.7 W. I estimate the front can shed about 2.1 W before it gets too warm.
- **Loud enough sound.** Bone speakers behind the ear are quiet and have almost no bass. In front of the ear is louder, but shows.
- **Flicker.** The planned color display flashes red, green and blue one after another. Dimming by current helps, but only a one-color mode can have fully constant light.
- **Radio next to the head.** 5G has strict exposure limits and needs a specialist and a test lab.
- **Fitting the computer.** The board has about half the area of ready-made modules with the same chip.
- **Replacing a phone.** Speakers and microphones are in the design but untested, and calls, emergency calls and banking apps are unsolved. Keep your phone.

## Files

- [`spec.md`](spec.md): the full plan
- [`frame/`](frame/): the 3D frame as part files. Its joints were checked in software for collisions, open and folding. Someone qualified should check it before anyone uses or makes it
- [`look-and-pinch-test/`](look-and-pinch-test/): a webcam test for looking and pinching. It also needs Google's MediaPipe hand model files, which are not kept here

Designed by Yves Glavtcheff with help from Claude, an AI model by Anthropic.
