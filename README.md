# QR Stamp

Turn a link and a picture into a QR code that looks like a postage stamp.

**[Open QR Stamp](https://qr.abhishek-sharma.com.np/)** · [Android app](https://github.com/4bhisheksharma/qr-stamp-app) · [Privacy](https://qr.abhishek-sharma.com.np/privacy)

![Four QR codes drawn as postage stamps: a sunset, a flower, waves under a moon and another sunset](docs/stamps.jpg)

Each stamp above is a working QR code, exported from the editor. Point your phone at one.

## What it does

![The editor, with settings on both sides of a large preview and a print tray below it](docs/editor.jpg)

- **Any link, any picture.** Upload, drop or paste a picture, or start from a sample. Then zoom, move and adjust it.
- **Your style.** Four dot shapes, five inks, five papers, and a stamp, a card or just the code. Add a caption and a price, or press Shuffle.
- **A scan check.** After every change, the editor reads the code back and tells you whether it scans, and what to change if it does not.
- **Read QR.** Take the text out of a picture of a code you already have and give it a new look.
- **Private.** Everything runs in the browser. Links and pictures are never uploaded.

### Print and download

Pull the lever, then collect a PNG (up to 4x) or an SVG, or copy the picture.

![A finished stamp in the print tray, with buttons to download or copy it](docs/print.jpg)

To print many at once, fill an A4 or US Letter page with copies. The PDF can include cut marks.

![Setting up a page of twenty stamps to print](docs/sheet.jpg)

### On a phone

![The link, picture, dots and frame settings on a phone](docs/phone.jpg)

Always try a printed stamp with a phone before you print a lot of them.


## How it works

Every module of the code becomes a small dot, so the picture shows between the dots. Where the picture is already dark or light enough, the dot can shrink. The corner markers stay solid, and the code uses the highest level of error correction.

One list of shapes, the scene, describes the finished stamp. The preview, PNG, SVG and PDF are all drawn from it, so they always match.


## The Android app

The same editor is also an Android app that works offline. It is in closed testing: [apply to join the test](https://app.abhishek-sharma.com.np/#qr-stamp).

## Licence

The code is available under the [MIT licence](LICENSE), © 2026 [Abhishek Sharma](https://www.abhishek-sharma.com.np/).

The fonts Chango, B612 Mono and VT323 have their own licence, the SIL Open Font License 1.1. "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.
