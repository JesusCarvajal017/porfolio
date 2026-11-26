"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".journey-card").forEach((card) => {
        gsap.from(card, {
          y: 34,
          autoAlpha: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        });
      });

      gsap.from(".principle-card", {
        y: 22,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".principles",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.fromTo(
        ".journey__progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".journey__timeline",
            start: "top center",
            end: "bottom center",
            scrub: 0.5,
          },
        },
      );
    });

    return () => context.revert();
  }, []);

  return null;
}
