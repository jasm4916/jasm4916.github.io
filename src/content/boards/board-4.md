---
# Board 4 — IN PROGRESS: the stages before the boards arrive (plan, schematic, layout, review & fab).
# After bring-up, add BRING-UP and RESULTS the same way as board-3.md, then set status: final.
ch: 4
status: in-progress
progress_note: >-
  The boards are on their way from fab. Assembly, bring-up, firmware and the Thevenin-resistance
  measurements go up here once they arrive.
slug: board-4
title: The Instrument Droid
short: INSTRUMENT DROID
kind: 4-LAYER · ARDUINO SHIELD · DATA ACQUISITION
color: "#6fe39a"
wave: steps
legend: LOAD STEPS
readout: DAC → OP-AMP → MOSFET LOAD · THEVENIN R vs CURRENT
layers: 4
size: 68.6 × 69.0 mm (2.7 × 2.7 in)
tool: KiCad 10 · JLCPCB
assembly: Hand-soldered SMT
summary: >-
  A 4-layer Arduino Uno shield that measures the Thevenin output resistance of a voltage source as its
  load current changes. The Arduino steps a DAC, an op-amp turns that into gate drive for a MOSFET load,
  and reading the source voltage at each current step gives its Thevenin voltage and resistance across
  the load range.
target: Plot Thevenin resistance vs. load current, automatically
measured: ""
layout_svg: svg/board-4-layout.svg
photo: null
photo_fallback: svg/stackup-top.svg
links:
  report: null
  gerbers: /downloads/board-4-gerbers.zip
  schematic: null
  model3d: null
---

## PLAN — Plan of record
The instrument droid is a 4-layer shield that plugs onto an Arduino Uno and does one job: measure how a voltage source's output resistance changes as you load it. The Arduino steps a DAC, an op-amp drives a MOSFET until the voltage across a sense resistor matches the DAC, and that sets a controlled current through the source under test. Reading the source's voltage at each step gives its Thevenin voltage and resistance across the load range.

**The requirements I designed to:**
- 4 layers, with real routing on both outer layers (at least 20% on the bottom)
- current from about 1 mA up to 3 A, stepped up as pulses of no more than 10% duty, so the MOSFET never has to dissipate 12 V × 1 A continuously
- a jumper that sets the maximum current at 300 mA or 3 A, by choosing the sense resistor
- stop the ramp if the source sags below 75% of its unloaded voltage
- a divider so sources up to 12 V fit the ADC's 0–5 V range
- a speaker and a few LEDs that show when a current pulse is on

lead: A 4-layer Arduino shield that measures how a source's output resistance changes with load current. The Arduino steps a DAC, an op-amp drives a MOSFET to pull a set current, and the source's voltage drop gives its Thevenin resistance.
keys:
  - { label: "Current range", value: "≈1 mA to 3 A, stepped" }
  - { label: "Pulses", value: "≤ 10% duty" }
  - { label: "Sources", value: "up to 12 V" }
media: svg/stackup-top.svg
caption: Board 4 rendered from my fabrication Gerbers

## SCHEMATIC — Parts & schematic
The schematic follows that signal chain, and the net names tell it:
- **SDA / SCL:** the I²C bus from the Arduino to the DAC, shared with a 4-pin OLED header (J8)
- **GATE:** the op-amp's output driving the MOSFET
- **ISRC:** the sense-resistor node, where the current is measured
- **VRM_IN / VRM_DIV:** the source under test coming in, and its divided-down copy for measurement
- **BUZZER:** the speaker drive (BZ1)

JP1 picks the current range; its silkscreen reads **3A / 0.3A**.

lead: The schematic follows the course's signal chain: DAC, op-amp, MOSFET and sense resistor, with a divider on the source under test. I also added a 4-pin OLED header on the same I²C bus.
keys:
  - { label: "Control", value: "DAC on I²C (SDA/SCL)" }
  - { label: "Range jumper", value: "JP1: 0.3 A / 3 A" }
  - { label: "Measured nodes", value: "ISRC · VRM_DIV" }

## LAYOUT — Layout
- **Four copper layers:** top, two inner layers and bottom. It's my first 4-layer board.
- **Uno shield footprint:** 68.6 × 69.0 mm, with the header rows labeled pin by pin (D0–D13, A0–A5 and the power pins).
- **Test points:** labeled DAC, GATE and ISRC, plus one on the VRM input, so every step of the control loop can be probed.
- **Clear labels:** the inputs read "DUT IN ≤12V · ONE AT A TIME", and JP1 reads 3A / 0.3A.
- **Silkscreen and outline:** the top edge is cut as a mountain skyline, with the CU logo in the silkscreen.

lead: My first 4-layer board, laid out in KiCad 10 as an Uno shield. The headers line up with the Uno's, and every node in the current loop has a labeled test point.
keys:
  - { label: "Layers", value: "4 copper" }
  - { label: "Size", value: "68.6 × 69.0 mm" }
  - { label: "Test points", value: "DAC · GATE · ISRC · VRM" }
media: layout_svg
caption: Top copper, drawn trace by trace from my fabrication Gerbers

## REVIEW & FAB — Review & fabrication
I exported the fabrication Gerbers from KiCad on November 16, 2026, and the boards are on their way. Next come hand assembly, bring-up, the firmware, and the Thevenin-resistance measurements on real sources.

lead: Gerbers exported from KiCad on November 16, 2026; the boards are on their way. Bring-up and results go up here once they arrive.
keys:
  - { label: "Gerbers", value: "Nov 16, 2026" }
  - { label: "Status", value: "in fabrication" }
media: svg/stackup-bottom.svg
caption: Bottom side, rendered from the same Gerbers
