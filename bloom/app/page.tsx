'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { mountBloom } from '../public/experience.js';

export default function BloomPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(ScrollTrigger, Draggable, Flip);
    return mountBloom(root.current, { gsap, ScrollTrigger, Draggable, Flip, Lenis });
  }, []);
  return <div ref={root} className="bloom-root min-h-screen" />;
}
