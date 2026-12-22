"use client";

import Image from "next/image";

/**
 * 6 choreographed cross-boundary orchid petal sets bridging 01->02 through 06->07.
 * Strictly ride edges/seams at z-[72] and fade out completely when panels settle.
 */
export function SereinPetalBridges() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[72] overflow-hidden"
    >
      {/* 01 -> 02: 2 blurred orchid petals sweeping diagonally upward */}
      <Image
        data-petal-bridge="s1Left"
        src="/textures/home/orchid-petal-blur.webp"
        alt=""
        width={240}
        height={226}
        className="absolute bottom-0 left-[10%] w-40 opacity-0 select-none will-change-transform sm:w-52"
      />
      <Image
        data-petal-bridge="s1Right"
        src="/textures/home/orchid-petal-blur.webp"
        alt=""
        width={220}
        height={208}
        className="absolute right-[12%] bottom-0 w-32 opacity-0 select-none will-change-transform sm:w-44"
      />

      {/* 02 -> 03: 1 slender side petal drifting bottom-left -> top-right */}
      <Image
        data-petal-bridge="s2Side"
        src="/textures/home/orchid-petal-side.webp"
        alt=""
        width={110}
        height={240}
        className="absolute bottom-0 left-[5%] w-14 opacity-0 select-none will-change-transform sm:w-20"
      />

      {/* 03 -> 04: 1 main petal + 1 small petal rising along bottom-right edge */}
      <Image
        data-petal-bridge="s3Main"
        src="/textures/home/orchid-petal-main.webp"
        alt=""
        width={240}
        height={224}
        className="absolute right-[6%] bottom-0 w-28 opacity-0 select-none will-change-transform sm:w-36"
      />
      <Image
        data-petal-bridge="s3Small"
        src="/textures/home/orchid-petal-small.webp"
        alt=""
        width={140}
        height={158}
        className="absolute right-[18%] bottom-0 w-16 opacity-0 select-none will-change-transform sm:w-20"
      />

      {/* 04 -> 05: 1 blurred petal drifting diagonally down-right from top-left */}
      <Image
        data-petal-bridge="s4Blur"
        src="/textures/home/orchid-petal-blur.webp"
        alt=""
        width={220}
        height={208}
        className="absolute top-0 left-[6%] w-32 opacity-0 select-none will-change-transform sm:w-40"
      />

      {/* 05 -> 06: 2 small petals rising symmetrically from bottom left/right edges */}
      <Image
        data-petal-bridge="s5Left"
        src="/textures/home/orchid-petal-small.webp"
        alt=""
        width={140}
        height={158}
        className="absolute bottom-0 left-[8%] w-20 opacity-0 select-none will-change-transform sm:w-24"
      />
      <Image
        data-petal-bridge="s5Right"
        src="/textures/home/orchid-petal-small.webp"
        alt=""
        width={140}
        height={158}
        className="absolute right-[9%] bottom-0 w-16 opacity-0 select-none will-change-transform sm:w-22"
      />

      {/* 06 -> 07: 1 serene main petal drifting quietly across the top edge */}
      <Image
        data-petal-bridge="s6Main"
        src="/textures/home/orchid-petal-blur.webp"
        alt=""
        width={220}
        height={208}
        className="absolute top-0 right-[12%] w-32 opacity-0 select-none will-change-transform sm:w-40"
      />
    </div>
  );
}
