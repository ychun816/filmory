"use client";

import Image from "next/image";
import Link from "next/link.js";
import { useState } from "react";

export default function Header() {
  const [isMenuActived, setIsMenuActived] = useState(false);

  const headerLinkItems = [
    {
      title: "Movie News",
      link_url: "#",
    },
    {
      title: "New Release",
      link_url: "#",
    },
    {
      title: "Journal",
      link_url: "#",
    },
  ];

  // Toggle Mobile Menu
  function toggleMobileMenu() {
    setIsMenuActived(!isMenuActived);
  }

  // Hover 時將每個字元包進 span
  function textFlow(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = e.currentTarget;
    const originalText = target.dataset.text || "";
    const newTextHTML = originalText
      .split("")
      .map((t) => `<span>${t === " " ? "&nbsp;" : t}</span>`)
      .join("");

    target.innerHTML = newTextHTML;
  }

  // Mouse Leave 時恢復原始文字
  function textStill(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = e.currentTarget;
    target.innerText = target.dataset.text || "";
  }

  return (
    <header className={isMenuActived ? "actived" : ""}>
      <div className="container header-container">
        <nav className="header-nav">
          <div className="mobile-header-wrap">
            <Link href="/" className="header-logo">
              <Image src="/images/logo/logo-white.svg" alt="FILMORY" width={180} height={60} />
            </Link>
            <div className="mobile-burger-btn" onClick={toggleMobileMenu}>
              <div className="burger-stroke"></div>
              <div className="burger-stroke"></div>
              <div className="burger-stroke"></div>
            </div>
          </div>
          <div className="font-messiri t-upper header-links">
            {headerLinkItems.map((link, i) => (
              <Link
                key={i}
                href={link.link_url}
                className="header-link"
                data-text={link.title}
                onMouseEnter={textFlow}
                onMouseLeave={textStill}>
                {link.title}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
