# Window Close Buttons

A window's close button comes from `FactionBorder`. It sits in a slot drawn into the border's top-right corner art.

### Adding a close button to a window

Pass `onClose` to `FactionBorder` (or `FactionBorderSelectable`):

```
<FactionBorder type={BorderType.FancyHeader} onClose={this.closeSelf.bind(this)}>
```

The border swaps its top-right corner to the slot version, places the close button in the slot, and plays the close sound on click. Leave `onClose` unset for no close button.

Primary, Selected, Decorative and FancyHeader have slot art. Secondary and Fancy don't, so `onClose` shows nothing on them.

### Adding buttons beside the close

`slotButtons` lines up more buttons to the left of the close, at the same size, each with a frame behind it. The World Map uses it for Maximize/Windowed:

```
slotButtons={[{ type: SlotButtonType.Maximize, onClick: this.toggleMaximizeSelf.bind(this) }]}
```

For a new kind of button, add it to `SlotButtonType` and its image to `SlotButtonImageKeys` in `FactionBorder.tsx`.

### Giving a border type a slot, or redrawing one

1. Draw the top-right corner with an empty slot for each realm, on the same canvas as the normal corner, in `camelot/dynamic/factions/assets` (e.g. `corner-primary-tr-empty-{realm}.png`). Keep the slot in the same spot for every realm, since one setting covers all three.
2. Add the image to `FactionData` in `factionData.ts` for each realm.
3. In `AllBorders` in `FactionBorder.tsx`, set `trCornerKeyEmpty` to that field, and `closeButton` to where the inside of the slot sits, measured in the corner art's own pixels: `cornerArtSizePx` (the art's width), `leftPx`, `topPx` and `sizePx`.
4. When a slot is redrawn, measure it again and update those numbers. The button size follows the slot.

Button art is 100x100 per realm: `window-close-slot-`, `window-maximize-slot-` and `window-windowed-slot-{realm}.png`. The frame behind extra buttons, `window-slot-frame-{realm}.png`, is 100x100 with the button filling its middle 80px.
