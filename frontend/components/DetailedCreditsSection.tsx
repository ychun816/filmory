"use client";

import { useState } from "react";

interface DetailedCreditsSectionProp {
  children: React.ReactNode;
}

export default function DetailedCreditsSection({ children }: DetailedCreditsSectionProp) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className={`credits-wrapper ${isOpen ? "actived" : "closed"}`}>
      <button type="button" className="credits-toggle" onClick={() => setIsOpen((prev) => !prev)}>
        {isOpen ? "Show Less" : "Show More"}
      </button>

      <div className="detail-credits font-elms-sans">{children}</div>
    </section>
  );
}
