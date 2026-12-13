import Image from "next/image";
import Link from "next/link.js";

export default function Footer() {
  const footerLinkItems = [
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

  return (
    <footer>
      <div className="container">
        <div className="content-wrapper">
          <div className="flex content-flex">
            <div className="footer-logo">
              <Image
                src="/images/logo/filmory-footer-logo.png"
                alt="FILMORY Logo: Every collection tells a story."
                fill
                sizes="(max-width: 768px) 180px, 16.7vw"
              />
            </div>
            <div className="footer-right-block">
              <nav className="font-messiri footer-links">
                {footerLinkItems.map((link, i) => (
                  <Link key={i} href={link.link_url} className="footer-link">
                    {link.title}
                  </Link>
                ))}
              </nav>
              <Link href="#" className="btn font-elms-sans footer-cta-btn">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
