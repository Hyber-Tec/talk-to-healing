import { GenIcon, type IconType } from "react-icons";

/**
 * One line that loops into a heart and sweeps up into an arrow, after the owner's own sketch.
 * Drawn on the same grid and with the same line weight as the Phosphor icons it sits beside.
 */
export const HeartArrow: IconType = (props) =>
  GenIcon({
    tag: "svg",
    attr: {
      viewBox: "0 0 256 256",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "16",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    child: [
      {
        tag: "path",
        attr: {
          fill: "none",
          strokeWidth: "16",
          d: "M58 234 C74 222 90 208 100 190 C115 162 142 138 142 100 C142 77 131 64 117 64 C101 64 92 82 91 118 C85 90 74 75 60 75 C45 75 36 88 36 107 C36 142 72 162 100 190 C138 226 208 150 220 36 M184 66 L221 30 L242 76",
        },
        child: [],
      },
    ],
  })(props);
