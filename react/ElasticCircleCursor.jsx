"use client";

/**
 * AnimateBox.dev — Elastic Circle Cursor (React)
 * https://animatebox.dev
 *
 * Soft-follow ring that stretches and rotates with pointer velocity.
 * Thin client wrapper around createElasticCircleCursor.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect } from "react";
import { createElasticCircleCursor } from "./elastic-circle-cursor.js";
import "./ElasticCircleCursor.css";

/**
 * @param {{
 *   size?: number,
 *   color?: string,
 *   borderWidth?: number,
 *   dotSize?: number,
 *   speed?: number,
 *   velocityScale?: number,
 *   maxVelocity?: number,
 *   maxStretch?: number,
 *   angleThreshold?: number,
 *   hideNativeCursor?: boolean,
 * }} props
 */
export function ElasticCircleCursor({
  size = 40,
  color = "#ffffff",
  borderWidth = 1,
  dotSize = 5,
  speed = 0.17,
  velocityScale = 4,
  maxVelocity = 150,
  maxStretch = 0.5,
  angleThreshold = 20,
  hideNativeCursor = true,
} = {}) {
  useEffect(() => {
    const instance = createElasticCircleCursor(document.body, {
      size,
      color,
      borderWidth,
      dotSize,
      speed,
      velocityScale,
      maxVelocity,
      maxStretch,
      angleThreshold,
      hideNativeCursor,
    });

    return () => instance.destroy();
  }, [
    size,
    color,
    borderWidth,
    dotSize,
    speed,
    velocityScale,
    maxVelocity,
    maxStretch,
    angleThreshold,
    hideNativeCursor,
  ]);

  return null;
}

export default ElasticCircleCursor;
