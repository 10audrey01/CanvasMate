"use client";

import Blockies from "react-blockies";

export default function Avatar({ size, username, className }) {
  return (
    <Blockies
      seed={username}
      scale={size / 8}
      className={`w-50px h-50px rounded-full ${className}`}
    />
  );
}
