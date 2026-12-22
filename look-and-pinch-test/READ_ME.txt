LOOK-AND-PINCH TEST

Start:   python3 ~/Downloads/Glasses_prototype/1_Look_and_pinch_test/start.py
Stop:    Ctrl+C in the terminal
Needs:   Python 3 (already on Arch) and Chrome or Firefox. Nothing to install. Works offline.

1. Hands: pick your webcam. Prop it near your forehead, pointing down at your hands, like the glasses would.
   If it faces you instead, set "Camera sits" to "In front, facing me".
2. Eyes: the mouse stands in for your eyes, with the error set by the slider. With an infrared camera
   close to one eye, pick it under "Look with", press Calibrate, and keep your head still.
3. Test: 20 squares light up one at a time. Look at the square, then pinch or press Space.
   Each score is saved in the results folder.

Worth trying: error at 0.5, 1, 1.5 and 2 degrees with each button size. That tells us how big buttons
must be, and how good the eye tracker has to be.

True size: enter your monitor's width and how far you sit, tick "True size", and the box covers the same
part of your view as the real display would.

Camera pictures stay in the browser. Only test scores are saved, on this computer.
Hand model: Google MediaPipe Hands, Apache 2.0 licence.
