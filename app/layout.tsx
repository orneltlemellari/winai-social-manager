import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  title: "Weekbook · WINAI Labs",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
