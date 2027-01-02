# WhatsApp Link Generator

Make a **WhatsApp click-to-chat link** (`wa.me`) with a ready message, a **QR code** to print at your counter or on a flyer, and a **button** to paste into your website.

**Live demo:** https://itsmefaijas.github.io/wa-link-generator/

- Understands local and international numbers: `9000 0000` (Oman), `050 123 4567` (UAE, leading 0 dropped), `+968…`, `00968…`
- Message templates in English and Arabic, or write your own
- QR code as PNG or SVG; website button HTML with a live preview
- **Floating chat bubble** for any website: one copy-paste snippet, left or right, with an optional greeting
- **Many links at once**: paste `number, name, extra` lines and get a personal link for each customer (`{name}` and `{extra}` in the message), with CSV download
- **Print a counter poster** with a large QR code
- No sign-up, no tracking, nothing stored on a server

## Tests

```bash
node --test
```

QR codes use [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), see `THIRD_PARTY.md`.

## License

MIT © Faijas · AutoTechServe
