import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { onUsb3Link } from './usbSpeed.ts';

let sysRoot: string;

const addDisk = async (
  disk: string,
  bus: string,
  port: string,
  speed?: string,
) => {
  const usbDevice = path.join(sysRoot, 'devices', bus, port);
  const scsiDevice = path.join(usbDevice, `${port}:1.0`, 'host0', '0:0:0:0');

  await mkdir(scsiDevice, { recursive: true });
  if (speed !== undefined) {
    await writeFile(path.join(usbDevice, 'speed'), `${speed}\n`);
  }

  await mkdir(path.join(sysRoot, 'block', disk), { recursive: true });
  await symlink(scsiDevice, path.join(sysRoot, 'block', disk, 'device'));
};

before(async () => {
  sysRoot = await mkdtemp(path.join(tmpdir(), 'sysfs-'));
  await addDisk('sda', 'usb2', '2-1', '5000');
  await addDisk('sdb', 'usb2', '2-2', '480');
  await writeFile(path.join(sysRoot, 'devices', 'usb2', 'speed'), '5000\n');
  await addDisk('sdc', 'usb1', '1-1');
});

after(async () => {
  await rm(sysRoot, { recursive: true, force: true });
});

test('a drive on a 5000 Mbps link is on USB 3', async () => {
  assert.equal(await onUsb3Link('sda', sysRoot), true);
});

test('a drive with no speed file is not on USB 3', async () => {
  assert.equal(await onUsb3Link('sdc', sysRoot), false);
});

test('a drive on a 480 Mbps link under a USB 3 root hub is not on USB 3', async () => {
  assert.equal(await onUsb3Link('sdb', sysRoot), false);
});

test('a disk sysfs does not have is not on USB 3', async () => {
  assert.equal(await onUsb3Link('sdz', sysRoot), false);
});
