import { expect, test } from '@playwright/test';
import { pages } from './pages.ts';

const homes = pages.filter((p) => p.name.startsWith('home'));
const viewports = [
  { name: 'desktop', width: 1280, height: 720 },
  { name: 'phone', width: 375, height: 812 },
] as const;

/** Half of the 44 px minimum target, less a pixel for rounding. */
const reach = 21;

interface PinGeometry {
  label: string;
  textMid: number;
  leadMid: number;
  hitsAbove: boolean;
  hitsBelow: boolean;
}

for (const { name, path } of homes) {
  for (const viewport of viewports) {
    test(`${name} pinout labels sit on their leads with 44 px targets (${viewport.name})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);

      const pins = await page.locator('.pinout .pin').evaluateAll(
        (items, offset) =>
          items.flatMap((item): PinGeometry[] => {
            const link = item.querySelector('a');
            const lead = item.querySelector('.lead');
            if (!link || !lead) return [];
            link.scrollIntoView({ block: 'center' });
            const range = document.createRange();
            range.selectNodeContents(link);
            const text = range.getBoundingClientRect();
            const bar = lead.getBoundingClientRect();
            const x = text.left + text.width / 2;
            const y = text.top + text.height / 2;
            const hits = (dy: number) => document.elementFromPoint(x, y + dy)?.closest('a') === link;
            return [
              {
                label: link.textContent?.trim() ?? '',
                textMid: y,
                leadMid: bar.top + bar.height / 2,
                hitsAbove: hits(-offset),
                hitsBelow: hits(offset),
              },
            ];
          }),
        reach,
      );

      expect(pins.length).toBeGreaterThan(0);
      for (const pin of pins) {
        expect
          .soft(Math.abs(pin.textMid - pin.leadMid), `${pin.label} centred on its lead`)
          .toBeLessThanOrEqual(1);
        expect.soft(pin.hitsAbove, `${pin.label} target reaches ${reach} px above`).toBe(true);
        expect.soft(pin.hitsBelow, `${pin.label} target reaches ${reach} px below`).toBe(true);
      }
    });
  }
}
