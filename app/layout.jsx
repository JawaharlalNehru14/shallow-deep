import "./globals.css";
import { ProgressProvider } from "@/lib/progress";
import Shell from "@/components/Shell";

export const metadata = {
  title: {
    default: "shallow/deepCopy: Shallow Copy vs Deep Copy for React developers",
    template: "%s · shallow/deepCopy",
  },
  description:
    "An interactive course on JavaScript references, shallow copy, deep copy and immutable updates in React, with a live code playground.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint so the saved theme is applied without a flash.
const themeScript = `try{var t=localStorage.getItem('shallow/deepCopy-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ProgressProvider>
          <Shell>{children}</Shell>
        </ProgressProvider>
      </body>
    </html>
  );
}
