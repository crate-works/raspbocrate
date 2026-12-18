import { TriangleAlert } from 'lucide-react';
import { cn } from '#/lib/utils.ts';

type Usb3WarningProps = {
  className?: string;
};

export const Usb3Warning = ({ className }: Usb3WarningProps) => (
  <div
    className={cn(
      'flex items-start gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400',
      className,
    )}
  >
    <TriangleAlert className="h-4 w-4 mt-0.5 shrink-0" />
    <p>
      This drive is in a USB 3 (blue) port, which can knock out the Wi-Fi
      hotspot. Move it to a USB 2 (black) port.
    </p>
  </div>
);
