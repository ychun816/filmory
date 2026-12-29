// HomeClient
"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { createIntro, type Intro } from "./utils/createIntro";
import MovieCard from "../components/MovieCard";
import type { Movie } from "../types/movie";
import Image from "next/image";
import { groupShineText } from "./utils/createShineText";
import Aos from "aos";
import Link from "next/link.js";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
// import movies from "../data/movies.json";
import reviews from "../data/reviews.json";
import ShineLogo from "../components/ShineLogo";

interface HomeClientProps {
  weeklyMovies: {
    id: number;
    title: string;
    posterUrl: string;
  }[];
}

export default function Home({ weeklyMovies }: HomeClientProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const staticMovies: Movie[] = [
    {
      id: 1,
      title: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-01.jpg",
      releaseYear: "2023",
      runTime: 180,
      overview:
        "A dramatization of the life story of J. Robert Oppenheimer, the physicist who had a large hand in the development of the atomic bombs that brought an end to World War II.",
      certification: "15+",
      voteAverage: 4.1,
      genreIds: [18, 36],
    },
    {
      id: 2,
      title: "The Silence of the Lambs",
      posterPath: "/images/poster/movie-poster-02.jpg",
      releaseYear: "1991",
      runTime: 118,
      overview:
        "A young FBI cadet is aided by a manipulative cannibal killer in her pursuit of a madman who skins his victims.",
      certification: "18+",
      voteAverage: 4.3,
      genreIds: [18, 27, 53, 80],
    },
    {
      id: 3,
      title: "Moonlight",
      posterPath: "/images/poster/movie-poster-03.jpg",
      releaseYear: "2016",
      runTime: 111,
      overview:
        "A young African-American man grapples with his identity and sexuality while experiencing the everyday struggles of childhood, adolescence, and burgeoning adulthood.",
      certification: "R-15",
      voteAverage: 3.7,
      genreIds: [18],
    },
    {
      id: 4,
      title: "Rogue One",
      posterPath: "/images/poster/movie-poster-04.jpg",
      releaseYear: "2016",
      runTime: 133,
      overview:
        "In a time of conflict, a group of unlikely heroes band together on a mission to steal the plans to the Death Star, the Empire's ultimate weapon of destruction.",
      certification: "6+",
      voteAverage: 3.9,
      genreIds: [878, 18, 14],
    },
    {
      id: 5,
      title: "Joker",
      posterPath: "/images/poster/movie-poster-05.jpg",
      releaseYear: "2019",
      runTime: 122,
      overview:
        "Arthur Fleck, a party clown and a failed stand-up comedian, leads an impoverished life with his ailing mother. However, when society shuns him and brands him as a freak, he decides to embrace the life of chaos in Gotham City.",
      certification: "15+",
      voteAverage: 4.2,
      genreIds: [18],
    },
  ];
  const staticdivePoster: DivePoster[] = [
    {
      id: 1,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-01.jpg",
    },
    {
      id: 2,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-02.jpg",
    },
    {
      id: 3,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-03.jpg",
    },
    {
      id: 4,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-04.jpg",
    },
    {
      id: 5,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-05.jpg",
    },
    {
      id: 6,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-06.jpg",
    },
    {
      id: 7,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-07.jpg",
    },
    {
      id: 8,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-08.jpg",
    },
    {
      id: 9,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-09.jpg",
    },
    {
      id: 10,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-10.jpg",
    },
    {
      id: 11,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-11.jpg",
    },
    {
      id: 12,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-12.jpg",
    },
    {
      id: 13,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-13.jpg",
    },
    {
      id: 14,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-14.jpg",
    },
    {
      id: 15,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-15.jpg",
    },
    {
      id: 16,
      alt: "Oppenheimer",
      posterPath: "/images/poster/movie-poster-16.jpg",
    },
  ];
  const staticdivePosterCount = staticdivePoster.length;

  type DivePoster = {
    id: number;
    alt: string;
    posterPath: string;
  };

  type Ellipse = {
    semiMajorAxis: number;
    semiMinorAxis: number;
    centerX: number;
    centerY: number;
  };

  type PosterOffset = {
    x: number;
    y: number;
  };

  type PosterPosition = {
    x: number;
    y: number;
    round: number;
    scale: number;
  };

  type PosterAnimation = {
    scale: number;
    opacity: number;
    x: number;
    y: number;
  };

  // ==== Movie Card Swipe ==== //
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [zIndices, setZIndices] = useState<number[]>(staticMovies.map((_, index) => index + 1));
  const [isFlipped, setIsFlipped] = useState(false);
  const [dragSide, setDragSide] = useState("");
  const DRAG_THRESHOLD = 10;

  // Weekly Releases Section: First swiper-slide check
  const [isBeginning, setIsBeginning] = useState(true);

  const startDrag = (x: number) => {
    // x 參數來自 Flashcard component 的 onPointerDown 觸發時傳入的事件物件 e.clientX
    setDragStartX(x);
    setIsDragging(true);
  };

  const onDrag = (x: number) => {
    if (!isDragging || dragStartX === null) return;

    const nextDragX = x - dragStartX;
    const nextDragSide = nextDragX > 0 ? "drag-right" : "drag-left";

    setDragX(nextDragX);
    setDragSide(nextDragSide);
  };

  const endDrag = () => {
    if (!isDragging) return;
    const isClick = Math.abs(dragX) < DRAG_THRESHOLD;

    if (isClick) {
      // 判定為點擊
      setIsFlipped((prev) => !prev);
    } else {
      // 判定為拖曳
      if (Math.abs(dragX) >= 150) handleDragEnd(dragX);
    }
    // reset
    setDragX(0);
    setIsDragging(false);
    setDragSide("");
  };

  function handleDragEnd(dragX: number) {
    if (Math.abs(dragX) < 150) return;

    setZIndices((prev) => {
      // topIndex : 代表更新排序state前，最上面的卡片位在陣列中的位置 (index值)
      const topIndex = prev.indexOf(prev.length);

      return prev.map((z, idx) => {
        // 將所有卡片位在 prev 陣列中的 index 值重新排列，原本最上方的卡片改到最下面，其他卡片 z-index + 1
        // 每張卡片的 z-index 將抓 zIndices[index]
        return idx === topIndex ? 1 : z + 1;
      });
    });
    setIsFlipped(false);
  }

  useEffect(() => {
    let playIntro = true;
    try {
      playIntro = sessionStorage.getItem("introPlayed") !== "1";
    } catch {}

    const logoEl = logoRef.current;

    const timer = new THREE.Timer();
    timer.connect(document);

    const cards: THREE.Mesh[] = [];
    const ringTiltGroup = new THREE.Group();
    const cardGroup = new THREE.Group();

    // Hide Logo if playing intro
    if (logoEl) {
      logoEl.classList.toggle("is-hidden", playIntro);
    }

    // Camera
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 2000);
    camera.position.z = 2;
    camera.position.y = 0;
    if (playIntro) camera.fov = 50; // 跑進場動畫時用 fov 50

    // Scene
    const scene = new THREE.Scene();

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    if (heroRef.current) {
      heroRef.current.appendChild(renderer.domElement); // Put Three.js views into heroRef
    }

    // White Plane 白色遮罩
    const whiteMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
    });
    const whitePlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), whiteMaterial);
    whitePlane.renderOrder = 999; // 最後畫，蓋在所有東西上面
    whitePlane.position.set(0, 0, -0.5); // 遮罩在相機正前方 0.5 位置
    whitePlane.visible = playIntro; // 跑進場動畫時才可見
    camera.add(whitePlane);
    scene.add(camera); // 相機要放進 scene，掛在它底下的白色遮罩才會被畫出來

    let intro: Intro | null = null; // 宣告進場動畫物件

    // Resize
    const baseWidth = 1440;
    const baseHeight = 900;
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      intro?.resize(width, height); // 進場動畫的後處理也要跟著調整大小

      const widthScale = width / baseWidth;
      const heightScale = height / baseHeight;

      const scale = THREE.MathUtils.clamp(Math.min(widthScale, heightScale), 0.6, 1);

      ringTiltGroup.scale.setScalar(scale);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // --------------------
    // Geometry
    // --------------------
    const thickness = 0.003; // 卡片厚度
    const geometry = new THREE.BoxGeometry(0.314, 0.425, thickness, 30, 10, 2);

    // --------------------
    // Curve Card
    // --------------------
    const position = geometry.attributes.position; // geometry 中每個頂點(vertex)的位置
    const radius = 0.6;

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const curveZ = Math.sqrt(radius * radius - x * x) - radius;

      if (z > 0) {
        // Front
        position.setZ(i, curveZ + thickness / 2);
      } else {
        // Back
        position.setZ(i, curveZ - thickness / 2);
      }
    }

    position.needsUpdate = true; // 當資料修改時，讓 three.js 將更新提交給 GPU 更新畫面
    geometry.computeVertexNormals();

    // --------------------
    // Posters
    // --------------------
    const posterPaths = [
      "/images/poster/movie-poster-01.jpg",
      "/images/poster/movie-poster-02.jpg",
      "/images/poster/movie-poster-03.jpg",
      "/images/poster/movie-poster-04.jpg",
      "/images/poster/movie-poster-05.jpg",
      "/images/poster/movie-poster-06.jpg",
      "/images/poster/movie-poster-07.jpg",
      "/images/poster/movie-poster-08.jpg",
      "/images/poster/movie-poster-09.jpg",
      "/images/poster/movie-poster-10.jpg",
      "/images/poster/movie-poster-11.jpg",
      "/images/poster/movie-poster-12.jpg",
      "/images/poster/movie-poster-13.jpg",
      "/images/poster/movie-poster-14.jpg",
    ];

    const textureLoader = new THREE.TextureLoader();
    const posters = posterPaths.map((path) => {
      const texture = textureLoader.load(path);

      texture.colorSpace = THREE.SRGBColorSpace;

      return texture;
    });

    // --------------------
    // Materials
    // --------------------
    const backMaterial = new THREE.MeshBasicMaterial({
      color: 0x333333,
    });
    const sideMaterial = new THREE.MeshBasicMaterial({
      color: 0x222222,
    });
    const frontMaterials: THREE.MeshBasicMaterial[] = [];

    // Ring Tilt
    ringTiltGroup.rotation.z = THREE.MathUtils.degToRad(-20);
    ringTiltGroup.rotation.x = THREE.MathUtils.degToRad(22);
    ringTiltGroup.rotation.y = THREE.MathUtils.degToRad(-5);
    ringTiltGroup.position.y = 0.15;

    ringTiltGroup.add(cardGroup);
    scene.add(ringTiltGroup);
    ringTiltGroup.visible = !playIntro; // 直到結束開場動畫後才顯示卡片環

    // --------------------
    // Cards
    // --------------------
    const cardCount = 14;
    const circleRadius = 0.79;

    const angleStep = (Math.PI * 2) / cardCount; // 每張卡片之間的角度

    for (let i = 0; i < cardCount; i++) {
      const frontMaterial = new THREE.MeshBasicMaterial({
        map: posters[i],
      });

      frontMaterials.push(frontMaterial);

      const cardMesh = new THREE.Mesh(geometry, [
        sideMaterial,
        sideMaterial,
        sideMaterial,
        sideMaterial,
        frontMaterial,
        backMaterial,
      ]);

      const angle = i * angleStep; // 決定卡片在圓環上的位置 (EX: 0°,30°, 60°)

      // Position
      cardMesh.position.x = circleRadius * Math.cos(angle);
      cardMesh.position.z = circleRadius * Math.sin(angle);

      // Rotation
      const outward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)); // 決定卡片 i 的 poster 面朝哪裡
      const quaternion = new THREE.Quaternion();

      quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
      cardMesh.quaternion.copy(quaternion);

      cardGroup.add(cardMesh);
      cards.push(cardMesh);
    }
    // --------------------
    // Intro Animation
    // --------------------
    if (playIntro) {
      intro = createIntro({ renderer, scene, camera });
    }

    const FINAL_Z = 2; // 相機最後停止的 Z 軸值
    const DOLLY_START_Z = 1.2; // 相機 Dolly 起始 Z 軸值
    const DOLLY_DELAY = 1.0; // 白色開始淡出後，過幾秒才開始後退
    const DOLLY_DURATION = 3.5; // 後退花幾秒
    const WHITE_FADE = 1.0; // 白色淡出花幾秒

    // stages:
    // orb：球在飄、旋轉、變亮、反白 | reveal：白色淡出 + 相機後退 | idle：固定旋轉
    let stage: "orb" | "reveal" | "idle" = playIntro ? "orb" : "idle";
    let revealStart = 0;

    // --------------------
    // Render
    // --------------------
    const animate = () => {
      timer.update();
      const now = timer.getElapsed();

      // 【 Phase 1: Orb 】
      if (stage === "orb" && intro) {
        const w = intro.update(now); // 白話進度 0 → 1
        whiteMaterial.opacity = THREE.MathUtils.smoothstep(w, 0.75, 1);

        if (w < 1) {
          intro.render(); // 有 Bloom 的渲染
          return; // 此幀結束，不往下跑
        }

        // ---- 換手：這一刻畫面是全白的，切換看不出來 ----
        intro.dispose();
        intro = null;
        ringTiltGroup.visible = true;
        camera.fov = 35;
        camera.position.z = DOLLY_START_Z; // 相機移到近處
        camera.updateProjectionMatrix();
        revealStart = now;
        stage = "reveal";
        try {
          sessionStorage.setItem("introPlayed", "1"); // 進場動畫狀態改成 「已播放」
        } catch {}
      }

      // 【 Phase 2: Fade to white + Dolly backward 】
      if (stage === "reveal") {
        const t = now - revealStart;

        // Fade In
        whiteMaterial.opacity = 1 - THREE.MathUtils.smoothstep(t, 0, WHITE_FADE);

        // Camera moving backward to FINAL_Z (curved speed)
        const d = THREE.MathUtils.clamp((t - DOLLY_DELAY) / DOLLY_DURATION, 0, 1);
        camera.position.z = THREE.MathUtils.lerp(DOLLY_START_Z, FINAL_Z, THREE.MathUtils.smootherstep(d, 0, 1));

        if (d >= 1) {
          stage = "idle";
          whitePlane.visible = false; // 進場動畫結束，隱藏遮罩
          logoRef.current?.classList.remove("is-hidden"); // 觸發淡入
        }
      }

      // 【 Phase 3: Cards carousell 】
      cardGroup.rotation.y += 0.003;
      renderer.render(scene, camera);
    };

    // Only run animation when showing in viewport
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer.reset();
          renderer.setAnimationLoop(animate);
        } else {
          renderer.setAnimationLoop(null);
        }
      },
      {
        threshold: 0,
      },
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    // --------------------
    // Clean Up
    // --------------------
    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);
      intro?.dispose();
      whitePlane.geometry.dispose();
      whiteMaterial.dispose();

      // Geometry
      renderer.dispose();
      renderer.domElement.remove(); // 避免 Strict Mode 下出現兩個 canvas
      geometry.dispose();

      // Shared Materials
      sideMaterial.dispose();
      backMaterial.dispose();

      // Indivual Materials
      frontMaterials.forEach((material) => {
        material.dispose();
      });

      // Textures
      posters.forEach((poster) => {
        poster.dispose();
      });

      // Observer
      observer.disconnect();

      // Timer
      timer.dispose();
    };
  }, []);

  // ==== Movie Poster Dive Scroll ==== //
  const [ellipse, setEllipse] = useState<Ellipse | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const movieDiveCanvaRef = useRef<HTMLDivElement | null>(null);

  // 象限在橢圓的角度
  const quadrantAngles = [125, 230, 315, 45];

  const getPosterOffset = (index: number): PosterOffset => {
    // 產生固定的偽隨機數，範圍為 0～1
    const random = (seed: number) => {
      const value = Math.sin(seed * 127.1) * 43758.5453;
      return value - Math.floor(value);
    };

    // 固定每張卡片的偏移方向與幅度
    const offsetX = (random(index + 1) - 0.5) * 120;
    const offsetY = (random(index + 101) - 0.5) * 100;

    return {
      x: offsetX,
      y: offsetY,
    };
  };

  const getPosterPosition = (index: number, ellipse: Ellipse): PosterPosition => {
    // 決定卡片所屬的象限
    const quadrantIndex = index % 4;

    // 決定這是第幾輪卡片
    const round = Math.floor(index / 4);

    // 每一圈縮小的比例
    const scale = Math.pow(0.76, round);

    // 每輪沿橢圓弧線移動的角度
    const angleOffset = round * 20;
    const angle = ((quadrantAngles[quadrantIndex] + angleOffset) * Math.PI) / 180;

    const isMobile = window.innerWidth <= 768;
    const horizontalScale = isMobile ? 60 : 0;
    const verticalScale = isMobile ? 0.8 : 1;

    // 計算橢圓上的座標
    const baseX = ellipse.centerX + ellipse.semiMajorAxis * scale * Math.cos(angle) + horizontalScale;
    const baseY = ellipse.centerY + ellipse.semiMinorAxis * scale * Math.sin(angle) * verticalScale;

    // 加入固定的隨機感偏移
    const offset = getPosterOffset(index);
    const offsetScale = 1 - scale;

    // 除第一圈之外的圈才加上偏移量
    const x = round === 0 ? baseX : baseX + offset.x * offsetScale;
    const y = round === 0 ? baseY : baseY + offset.y * offsetScale;

    return { x: x - 120, y: y - 160, round, scale };
  };

  const getPosterAnimation = (
    index: number,
    count: number,
    progress: number,
    position: PosterPosition,
    ellipse: Ellipse,
  ): PosterAnimation => {
    // 0~1: 海報的深度順序
    const depth = count <= 1 ? 1 : 1 - index / (count - 1);

    // 每張海報的初始 scale ，全部小於 0.2
    const initialScale = 0.05 + depth * 0.12;

    // 前景海報放大較快，背景海報放大較慢
    const exponent = 2 - depth * 1.3;
    const cardProgress = Math.pow(progress, exponent);

    // 從初始 scale 漸進放大，最大到 1.2
    const scale = initialScale + (1.4 - initialScale) * cardProgress;

    // scale < 0.2：不可見
    // scale 0.2～1：逐漸顯現
    // scale 1～1.2：逐漸淡出
    let opacity = 0;

    if (scale >= 0.2 && scale <= 1) {
      opacity = (scale - 0.2) / 0.8;
    } else if (scale > 1 && scale < 1.2) {
      opacity = (1.2 - scale) / 0.2;
    }

    // 海報相對於橢圓中心的方向
    const posterCenterX = position.x + 120;
    const posterCenterY = position.y + 160;

    const directionX = posterCenterX - ellipse.centerX;
    const directionY = posterCenterY - ellipse.centerY;

    // 向外移動的最大距離
    const moveDistance = 180 * progress;

    return {
      scale: Math.min(scale, 1.2),
      opacity: Math.max(0, Math.min(opacity, 1)),
      x: directionX === 0 ? 0 : (directionX / Math.abs(directionX)) * moveDistance,
      y: directionY === 0 ? 0 : (directionY / Math.abs(directionY)) * moveDistance,
    };
  };

  // AOS Init
  useEffect(() => {
    Aos.init({
      duration: 1000,
      once: false,
    });
  }, []);

  // Update Ellipse & Resize
  useEffect(() => {
    const diveCanva = movieDiveCanvaRef.current;

    if (!diveCanva) return;

    const updateEllipse = () => {
      const width = diveCanva.clientWidth;
      const height = diveCanva.clientHeight;

      const isMobile = window.innerWidth <= 768;

      setEllipse({
        semiMajorAxis: isMobile ? width * 0.3 : width / 2,
        semiMinorAxis: isMobile ? height / 2.5 : height * 0.4,
        centerX: width / 2,
        centerY: height / 2,
      });
    };

    updateEllipse();

    // 容器尺寸改變時，重新計算
    const observer = new ResizeObserver(updateEllipse);
    observer.observe(diveCanva);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>(".movie-dive-section");
    if (!section) return;

    let ticking = false;

    const updateProgress = () => {
      const rect = section.getBoundingClientRect();
      const viewPortHeight = window.innerHeight;
      const scrollDistance = section.offsetHeight - viewPortHeight;
      const progress = scrollDistance > 0 ? Math.max(0, Math.min(1, -rect.top / scrollDistance)) : 0;

      setScrollProgress(progress);
      ticking = false;
    };

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;
      requestAnimationFrame(updateProgress);
    };

    updateProgress();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    groupShineText();
  }, []);

  return (
    <div className="wrap" data-page="homepage">
      <div className="hero" ref={heroRef}>
        <div className="logo-shine-group" ref={logoRef}>
          <ShineLogo />
          <p className="t-primary t-upper font-messiri description">Collect ‧ Rewind ‧ Share what you love</p>
        </div>
      </div>
      <div className="container">
        <div className="card-swipe-section">
          <div className="cards-group">
            <div className="swipe-hint" style={{ zIndex: Math.max(...zIndices) + 1 }}>
              Swipe right for the ones you love. Skip the rest.
            </div>
            <div className="cards">
              {staticMovies.map((movie, index) => {
                const maxZ: number = Math.max(...zIndices);
                const isTopCard: boolean = zIndices[index] === maxZ;
                const maxRotation: number = 180 / maxZ;
                const median = Math.round(maxZ / 2);
                const rotationAngle = maxRotation > 1 ? 5 : maxRotation;
                const cardTransform =
                  isTopCard && isDragging
                    ? `translateX(calc(-50% + ${dragX}px)) translateY(-50%) rotate(${maxZ * -1}deg)`
                    : `translateX(calc(-50% + ${zIndices[index] * 15 - maxZ * 9}px)) translateY(-50%) rotate(${zIndices[index] * maxZ - median * rotationAngle}deg)`;

                return (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isTopCard={isTopCard}
                    startDrag={startDrag}
                    onDrag={onDrag}
                    isDragging={isDragging}
                    endDrag={endDrag}
                    zIndex={zIndices[index]}
                    maxZ={maxZ}
                    isFlipped={isFlipped}
                    cardTransform={cardTransform}
                    dragSide={dragSide}
                  />
                );
              })}
            </div>
          </div>
          <div className="text-group">
            <h2>
              <span className="t-primary shine-text-primary">Discover</span>&ensp;Movies Naturally
            </h2>
            <p className="font-messiri">
              FILMORY helps movie lovers discover, organize, and share the films that matter to them.
            </p>
          </div>
        </div>
      </div>
      <section className="movie-dive-section">
        <div className="movie-dive-canva" ref={movieDiveCanvaRef}>
          <div className="dive-posters">
            {ellipse &&
              staticdivePoster.map((poster, index) => {
                const position = getPosterPosition(index, ellipse);
                const zIndex = staticdivePosterCount - index;

                const { scale, opacity, x, y } = getPosterAnimation(
                  index,
                  staticdivePosterCount,
                  scrollProgress,
                  position,
                  ellipse,
                );

                return (
                  <div
                    className="dive-poster"
                    key={poster.id}
                    style={{
                      left: `${position.x}px`,
                      top: `${position.y}px`,
                      zIndex: zIndex,
                      transform: `translate(${x}px, ${y}px) scale(${scale})`,
                      opacity: opacity,
                    }}
                    data-round={position.round}>
                    <Image src={poster.posterPath} alt={poster.alt} fill sizes="(max-width: 768px) 180px, 240px" />
                  </div>
                );
              })}
          </div>
          <div className="font-messiri t-center title-group" style={{ zIndex: staticdivePosterCount + 1 }}>
            <h2>
              Your Collections.&nbsp;
              <br />
              <span className="t-primary shine-text-primary">Your Taste</span>
            </h2>
            <p>Create personalized lists for every mood, genre, or unforgettable movie night.</p>
          </div>
          <div className="orbs-group">
            <div className="orbs">
              <div className="orb primary"></div>
              <div className="orb second"></div>
            </div>
          </div>
        </div>
      </section>
      <section className="feature-share-comment">
        <div className="container">
          <div className="feature-share-layout flex">
            <div className="review-animation-block" data-aos="fade-right">
              <div className="movie-card-skewed">
                <Image
                  src="/images/poster/movie-poster-17.jpg"
                  alt="The Odyssey Movie Poster"
                  fill
                  sizes="(max-width: 1280px) 240px, 280px"
                />
                <div className="linear-mask"></div>
              </div>
              <div className="font-elms-sans review-comments">
                <div className="comment-box primary-color">
                  <div className="like-rate">
                    <span className="average bold">4.5</span>/<span className="max-range">5</span>
                  </div>
                  <p className="comment">
                    Honestly, I had a great time with this. The visuals were incredible, and the whole journey felt huge
                    and exciting_
                  </p>
                </div>
                <div className="comment-box second-color">
                  <div className="like-rate">
                    <span className="average bold">5.0</span>/<span className="max-range">5</span>
                  </div>
                  <p className="comment">
                    I honestly felt like I was watching something completely different from the usual blockbuster. The
                    scale is insane, and the visuals are absolutely beautiful. It’s a little long, but I was never
                    bored.
                  </p>
                </div>
                <div className="comment-box primary-color">
                  <p className="comment">
                    I honestly felt like I was watching something completely different from the usual blockbuster. The
                    scale is insane, and the visuals are absolutely beautiful. It’s a little long, but I was never
                    bored.
                  </p>
                </div>
              </div>
            </div>
            <div className="review-text font-messiri" data-aos="fade-left">
              <h2>
                <span className="overline">More than reviews — </span>
                <div className="text-shine-group">
                  <span className="text-shine t-primary master mega-title">Share</span>
                  <span className="text-shine t-primary clone mega-title t-blur"></span>
                </div>
                <div className="text-shine-group">
                  <span className="text-shine t-primary master big-title">what you love</span>
                  <span className="text-shine t-primary clone big-title t-blur"></span>
                </div>
              </h2>
              <p className="review-description">
                FILMORY helps movie lovers discover, organize, and share the films that matter to them.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="home-cta-banner">
        <div className="content-wrapper t-center font-messiri">
          <div className="text-group">
            <h2>Start Building Your Movie Story.</h2>
            <p>
              Create collections, review movies, discover new favorites, and connect with people who love cinema as much
              as you do.
            </p>
          </div>
          <Link href="#" className="btn btn-shape-pill filled-primary stroke-white font-elms-sans">
            Start Now
          </Link>
        </div>
        <div className="card-waves">
          <div className="wave"></div>
          <div className="wave"></div>
          <div className="wave"></div>
        </div>
      </section>
      <section className="weekly-releases-section">
        <div className="container">
          <div className="title-divide-line-group">
            <h2 className="title-target">
              <span className="t-primary shine-text-primary">Weekly&nbsp;</span>
              <span className="shine-text-white">Releases</span>
            </h2>
          </div>
        </div>
        <Swiper
          slidesPerView={2.5}
          spaceBetween={12}
          grabCursor={true}
          breakpoints={{
            412: {
              slidesPerView: 3.5,
              spaceBetween: 14,
            },
            640: {
              slidesPerView: 4.7,
              spaceBetween: 16,
            },
            768: {
              slidesPerView: 5.7,
              spaceBetween: 16,
            },
            1024: {
              slidesPerView: 6.7,
              spaceBetween: 18,
            },
            1280: {
              slidesPerView: 7.7,
              spaceBetween: 20,
            },
          }}
          className="movie-items-swiper"
          wrapperClass={isBeginning ? "first-actived" : ""}
          onSlideChange={(swiper) => setIsBeginning(swiper.isBeginning)}
          onReachBeginning={() => setIsBeginning(true)}
          onReachEnd={() => setIsBeginning(false)}>
          {weeklyMovies.map((movie) => (
            <SwiperSlide key={movie.id}>
              <Link className="movie-item font-elms-sans" href={`/movies/${movie.id}`}>
                <div className="movie-imgbox">
                  <Image
                    src={movie.posterUrl || "/images/default-image.jpg"}
                    alt={`${movie.title} movie poster`}
                    fill
                    sizes="
                      (max-width: 412px) calc((100vw - 18px) / 2.5),
                      (max-width: 640px) calc((100vw - 35px) / 3.5),
                      (max-width: 768px) calc((100vw - 59.2px) / 4.7),
                      (max-width: 1024px) calc((100vw - 75.2px) / 5.7),
                      (max-width: 1280px) calc((100vw - 102.6px) / 6.7),
                      calc((100vw - 134px) / 7.7)
                    "
                  />
                  <div className="neon-glass-blur">
                    <button className="btn-shape-pill add-to-list-btn">Watchlist</button>
                  </div>
                </div>
                <div className="movie-info">
                  <div className="like-rate">
                    <span className="average bold">4.7</span>/<span className="max-range">5</span>
                  </div>
                  <h3 className="font-elms-sans movie-title">{movie.title}</h3>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
      <section className="latest-reviews">
        <div className="container">
          <div className="title-divide-line-group">
            <h2 className="title-target">
              <span className="t-primary shine-text-primary">Latest&nbsp;</span>
              <span className="shine-text-white">Reviews</span>
            </h2>
          </div>
          <div className="reviews-items">
            {reviews.map((review) => (
              <div className="review-item" key={review.id} data-aos="fade-down">
                <div className="movie-imgbox">
                  <Image
                    src={review.images.posterPath}
                    alt={`${review.title} movie poster`}
                    fill
                    sizes="(max-width: 412px) 72px, (max-width: 768px) 90px, 120px"
                  />
                </div>
                <div className="review-content">
                  <div className="font-elms-sans movie-title">{review.movie_title}</div>
                  <h3 className="bold review-title">{review.title}</h3>
                  <div className="review-info-group">
                    <div className="user-title-group">
                      <div className="avatar-imgbox">
                        <Image
                          src={review.user_avatar_path}
                          alt={`${review.user_name} avatar`}
                          fill
                          sizes="(max-width: 768) 24px, 28px"
                        />
                      </div>
                      <div className="user-name">{review.user_name}</div>
                    </div>
                    <div className="like-rate">
                      <span className="bold average">{review.user_movie_rate}</span>/
                      <span className="max-range">5</span>
                    </div>
                  </div>
                  <p className="comment-text">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
