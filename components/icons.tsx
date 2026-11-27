import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function Icon({ size = 18, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="currentColor" aria-hidden {...props}>
      {children}
    </svg>
  );
}

// Thin round stroke for open glyphs.
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// Trace every filled shape with this. It puffs the shape out a little and rounds all of its corners.
const puff = { stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round" } as const;

export const MenuIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...line} strokeWidth={2} d="M3.5 6.4h11M3.5 11.6h7.2" />
  </Icon>
);

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...puff} d="M5.5 4.1c0-.54.58-.87 1.04-.58l6.92 4.32a1.37 1.37 0 010 2.32l-6.92 4.32c-.46.29-1.04-.04-1.04-.58z" />
  </Icon>
);

export const SunIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle {...puff} cx="9" cy="9" r="2.1" />
    <path {...line} d="M9 2.9v1.55M9 13.55v1.55M2.9 9h1.55M13.55 9h1.55M4.7 4.7l1.1 1.1m6.4 6.4 1.1 1.1m0-8.6-1.1 1.1m-6.4 6.4-1.1 1.1" />
  </Icon>
);

// Both paths use the same cubic contour points for a reversible morph.
export const flashPath =
  "M 10.7 3.2 C 10.4 4.4 10 6.1 9.6 7.3 C 10.8 7.3 12.1 7.3 13.3 7.3 C 14 7.3 14.5 8.1 14.1 8.5 C 11.8 10.6 9.5 12.8 7.2 14.9 C 7.4 13.3 7.9 11.8 8.3 10.2 C 7 10.2 5.5 10.2 4.3 10.2 C 3.6 10.2 3.3 9.6 3.9 9.1 C 6.1 7.1 8.4 5.1 10.7 3.2 Z";

export const firePath =
  "M 9.6 3.1 C 9.45 4.65 9.9 6 11.2 7.25 C 12.85 8.85 13.9 10.2 13.9 11.25 C 13.9 13.6 11.75 15 9.1 15 C 6.35 15 4.1 13.25 4.1 10.75 C 4.1 9.45 4.55 8.35 5.15 7.85 C 5.35 9.1 6.1 9.6 7.1 9.45 C 8.65 9.25 8.55 7.7 7.9 6.5 C 7.35 5.3 8.2 3.85 9.6 3.1 Z";

export const FlashIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...puff} d={flashPath} />
  </Icon>
);

export const FireIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...puff} d={firePath} />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...line} d="M6.2 7.7V6.2a2.8 2.8 0 015.6 0v1.5" />
    <rect {...puff} x="4.45" y="7.7" width="9.1" height="6.8" rx="1.65" />
  </Icon>
);

export const ExpandIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...line} d="M10.6 7.4l3.6-3.6m-4.3 0h4.3v4.3M7.4 10.6l-3.6 3.6m4.3 0H3.8V9.9" />
  </Icon>
);

// The note head becomes the left ear cup. The flag and stem unfold into the
// headband and right cup; matching cubic segments keep both directions smooth.
export const musicHeadPath =
  "M 6.3 9.05 C 7.15 9.05 7.95 9.38 8.52 9.95 C 9.09 10.52 9.45 11.3 9.45 12.2 C 9.45 13.1 9.09 13.88 8.52 14.45 C 7.95 15.02 7.15 15.35 6.3 15.35 C 5.45 15.35 4.65 15.02 4.08 14.45 C 3.51 13.88 3.15 13.1 3.15 12.2 C 3.15 11.3 3.51 10.52 4.08 9.95 C 4.65 9.38 5.45 9.05 6.3 9.05 Z";
export const headphoneLeftCupPath =
  "M 5.3 8.95 C 6.6 8.95 7.65 9.25 7.65 10.45 C 7.65 11.3 7.65 12.25 7.65 13.1 C 7.65 14.25 6.7 15.2 5.5 15.2 C 5.3 15.2 5 15.2 4.8 15.2 C 3.8 15.2 3 14.25 3 13.1 C 3 12.25 3 11.3 3 10.45 C 3 9.85 3.35 9.4 3.85 9.15 C 4.25 8.95 4.75 8.95 5.3 8.95 Z";
export const musicFlagPath =
  "M 8.05 11.9 C 8.05 9.25 8.05 5.6 8.05 3.2 C 8.05 2.65 8.4 2.5 8.85 2.65 C 10.8 3.2 13.1 3.8 15 4.35 C 15.35 4.45 15.5 4.7 15.5 5.1 C 15.5 5.95 15.5 6.8 15.5 7.65 C 15.5 8.3 15.25 8.55 14.75 8.4 C 13.1 7.9 11.35 7.4 9.45 6.9 C 9.45 8.6 9.45 10.3 9.45 11.9 C 9.45 12.35 9.2 12.6 8.9 12.6 C 8.45 12.6 8.05 12.35 8.05 11.9 C 8.05 11.9 8.05 11.9 8.05 11.9 C 8.05 11.9 8.05 11.9 8.05 11.9 Z";
export const headphoneBandPath =
  "M 3 10.4 C 3 7 5.7 2.7 9 2.7 C 12.3 2.7 15 5.5 15 9 C 15 10.4 15 11.7 15 13.1 C 15 14.25 14.1 15.2 12.85 15.2 C 12.65 15.2 12.4 15.2 12.2 15.2 C 11.15 15.2 10.35 14.25 10.35 13.1 C 10.35 12.3 10.35 11.15 10.35 10.35 C 10.35 9.4 10.75 8.95 11.55 8.95 C 12.3 8.95 12.9 9.15 13.3 9.5 C 13.3 6.75 11.7 4.75 9 4.75 C 6.3 4.75 4.7 6.75 4.7 9.5 C 4.2 9.75 3.6 10.05 3 10.4 Z";

export const MusicIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d={musicFlagPath} />
    <path d={musicHeadPath} />
  </Icon>
);

export const HeadphonesIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d={headphoneBandPath} />
    <path d={headphoneLeftCupPath} />
  </Icon>
);

// Both silhouettes use the same contour points. The leaf's open vein becomes
// a zero-area subpath inside the flame, so it disappears without a cut.
const leafOutlinePath =
  "M 4.7 15.55 C 4.1 15.5 3.9 15.1 4.1 14.5 C 4.2 13.9 4.5 13.2 4.7 12.7 C 3.7 11.4 3.4 10.1 3.6 8.8 C 4.2 4.9 7.5 3.5 14.2 3.5 C 14.5 3.5 14.7 3.8 14.7 4.2 C 14.7 9.6 13.2 12.6 9.8 13.2 C 8.5 13.5 6.8 13.4 5.7 13.3 C 5.5 13.9 5.35 14.6 5.2 15.1 C 5.1 15.5 4.9 15.6 4.7 15.55 Z";
const leafVeinPath =
  "M 5.2 12.4 C 6 10.5 7.2 9 9.4 7.9 C 9.9 7.65 10.4 8 10.4 8.45 C 10.4 8.8 10.15 9.05 9.85 9.2 C 8.3 10 7.25 11.2 6.5 12.8 C 6.15 13.5 5.65 13.6 5.25 13.25 C 5.05 13.05 5.05 12.75 5.2 12.4 Z";
const leafFlameOutlinePath =
  "M 9.2 15.4 C 6.2 15.4 4.1 13.5 4.1 10.9 C 4.1 8.8 5.1 7.5 6.3 6.3 C 7.5 5.1 7.8 4.2 8 2.8 C 8.2 2.3 8.7 2.4 9.1 2.9 C 10.5 4.5 10.9 6.4 10.1 8.8 C 10.8 8.5 11.6 7.3 12 7.3 C 12.4 7.3 12.6 7.4 12.9 7.9 C 14.2 9.7 14.6 11 14.2 12.5 C 13.8 14.3 12.1 15.4 9.2 15.4 Z";
const closedVeinPath =
  "M 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 C 9.2 10.6 9.2 10.6 9.2 10.6 Z";

export const leafPath = `${leafOutlinePath} ${leafVeinPath}`;
export const leafFlamePath = `${leafFlameOutlinePath} ${closedVeinPath}`;

export const LeafIcon = (p: IconProps) => (
  <Icon {...p}>
    <path fillRule="evenodd" d={leafPath} />
  </Icon>
);

export const LeafFlameIcon = (p: IconProps) => (
  <Icon {...p}>
    <path fillRule="evenodd" d={leafFlamePath} />
  </Icon>
);

export const volumeSpeakerPath =
  "M 4.6 6.7 L 5.8 6.7 L 9 3.55 C 9.55 3.05 10.2 3.45 10.2 4.1 L 10.2 13.9 C 10.2 14.55 9.55 14.95 9 14.45 L 5.8 11.3 L 4.6 11.3 C 3.85 11.3 3.25 10.7 3.25 9.95 L 3.25 8.05 C 3.25 7.3 3.85 6.7 4.6 6.7 Z";
export const volumeNearWavePath =
  "M 13 6.8 C 13.6 8.1 13.6 9.9 13 11.2";
export const volumeFarWavePath =
  "M 14.65 5.25 C 16.2 7.3 16.2 10.7 14.65 12.75";
export const volumeMuteDownPath =
  "M 13.15 7.35 C 14.05 8.45 14.95 9.55 15.85 10.65";
export const volumeMuteUpPath =
  "M 15.85 7.35 C 14.95 8.45 14.05 9.55 13.15 10.65";

export const VolumeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path {...puff} d={volumeSpeakerPath} />
    <path {...line} d={volumeNearWavePath} />
    <path {...line} d={volumeFarWavePath} />
  </Icon>
);
