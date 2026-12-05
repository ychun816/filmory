"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";

export default function MovieDive() {
  useEffect(() => {
    // Camera
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 2000);

    // Scene
    const scene = new THREE.Scene();

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    const posterGroup = new THREE.Group();
  }, []);
}
