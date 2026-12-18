import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

const usb3SpeedMbps = 5000;

const readSpeed = async (dir: string): Promise<number | null> => {
  try {
    const speed = Number.parseInt(
      await readFile(path.join(dir, 'speed'), 'utf8'),
      10,
    );

    return Number.isNaN(speed) ? null : speed;
  } catch {
    return null;
  }
};

const usbLinkSpeedMbps = async (
  disk: string,
  sysRoot: string,
): Promise<number | null> => {
  try {
    const root = await realpath(sysRoot);
    let dir = await realpath(path.join(root, 'block', disk, 'device'));

    while (dir.startsWith(`${root}${path.sep}`)) {
      const speed = await readSpeed(dir);

      if (speed !== null) {
        return speed;
      }

      dir = path.dirname(dir);
    }

    console.warn(`No USB link speed found in sysfs for ${disk}`);

    return null;
  } catch (error) {
    console.warn(`Could not read the USB link speed for ${disk}:`, error);

    return null;
  }
};

export const onUsb3Link = async (
  disk: string,
  sysRoot = '/sys',
): Promise<boolean> =>
  ((await usbLinkSpeedMbps(disk, sysRoot)) ?? 0) >= usb3SpeedMbps;
