import { useEffect } from "react";

// Your old site loaded different CSS files on different pages, and some of those files
// style <body>. In React there is only one page, so the files would fight each other.
// This hook adds a page's CSS when the page appears and removes it when the page goes away.
export default function usePageStyles(cssTexts) {
  useEffect(() => {
    const tags = cssTexts.map((css) => {
      const tag = document.createElement("style");
      tag.textContent = css;
      document.head.appendChild(tag);
      return tag;
    });

    // cleanup: runs when the page disappears
    return () => tags.forEach((tag) => tag.remove());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}