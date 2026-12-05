import type { Metadata } from "next";
import { El_Messiri, Elms_Sans } from "next/font/google";
import "../styles/main.scss";
import "aos/dist/aos.css";
import Footer from "../components/Footer";
import Header from "../components/Header";

const elMessiri = El_Messiri({
  variable: "--font-el-messiri",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const elmsSans = Elms_Sans({
  variable: "--font-elms-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Filmory",
  description: "A movie index and insight sharing website",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${elMessiri.variable} ${elmsSans.variable}`}>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
