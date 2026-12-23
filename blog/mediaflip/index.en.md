---
title: MediaFlip, a tailor-made converter
summary: A client I met on Discord needed to convert animations and videos without losing a single color. That's how MediaFlip was born.
---
Some projects start with a casual conversation. This one started on **Discord**, with someone who had a very specific problem and ended up becoming my client.

## The problem

They needed to convert Flash animations (SWF) to GIF and videos to MP4 to publish them online. Sounds simple, but there was one condition that changed everything: **the colors couldn't change at all**. No banding in gradients, no washed-out tones, no flicker.

The tools they had tried couldn't do it. So I offered to build one for them.

## What I built

![The MediaFlip window](ventana.webp "MediaFlip: a single .exe, with tabs.")

**MediaFlip** is a Windows desktop app built in **C#** with WinForms and **FFmpeg** under the hood. It's portable: a single `.exe`, with one tab for animations and another for video, and it can also be used from the command line.

## The hard part: colors

The most interesting part was fighting with color.

- **In GIFs**, each frame only allows 256 colors. When a whole gradient changed, whatever didn't fit showed up as banding. I ended up writing **my own lossless GIF encoder**: exact pixels stay exact, and only where the palette falls short does it apply a soft dither. Visibly banded areas dropped from almost 6% to under 0.3%.
- **In videos**, I found that a seemingly harmless FFmpeg option was silently converting colors from one standard to another. I fixed it by declaring the original color format before processing, and I chose the codec and pixel format by **measuring how each combination actually looked in Chrome and Firefox**, not by trusting theory.

## Working with the client

Every version came out of their real-world tests. They'd send me what didn't look right, I'd reproduce it, measure it and fix it. In under a week we went from a prototype to a tool they actually use.

## What I take away

I learned more about color spaces and video encoding in those days than in a long time. And it confirmed something I love about this work: **truly listening to the client's problem is worth more than the first solution that comes to mind**.

## Discord as a starting point

There was something else this project left me, and it has nothing to do with code. **I learned I could grow by using platforms like Discord**: that's where I met my client, where we talked through every version, and where we still keep in touch.

I realized I didn't have to wait for clients to find me through other channels. If a conversation on a server had turned into a real project, it could happen again.

So I started picturing the next step: **building my own base on Discord**, a server where I can meet more people who need something tailor-made, show what I do and stay in touch with those who already trusted me.

The code is on [GitHub](https://github.com/carlosarenas-dev/mediaflip).
