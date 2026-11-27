import React from "react";
import { IstClock } from "@/components/ist-clock"

const Footer = () => {
  return (
    <footer className="w-full px-3 pb-8 sm:px-6">
      <svg
        aria-labelledby="footer-illustration-title"
        className="mx-auto h-auto w-full max-w-xl text-muted-foreground"
        fill="none"
        role="img"
        viewBox="0 0 875 228"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id="footer-illustration-title">Thank you, that's it</title>

        <g
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* distant hills and little clouds */}
          <g opacity=".48" strokeWidth="2.2">
            <path d="M47 160c22-13 42-20 65-21 29-1 50 8 72 27" />
            <path d="M688 153c22-11 48-18 77-18 25 0 44 6 60 14" />
            <path d="M170 109c7-8 14-11 21-10 4-5 12-5 17 0 7-2 12 1 14 7-7 1-14 1-20 1-12 1-21 1-32 2Z" />
            <path d="M634 96c7-7 13-9 19-7 5-5 13-5 18 0 7-2 12 1 14 7-8 1-14 1-21 1-11 0-20-1-30-1Z" />
            <circle cx="748" cy="101" r="8.5" />
          </g>

          {/* bridge deck and roadway */}
          <g opacity=".86" strokeWidth="2">
            <path d="M104 159 768 160" />
            <path d="M104 165c109-1 190 0 290 0s213 1 374-1" />
            <path d="M105 157c52 1 98-1 145 0 15 0 24 2 37 1" />
            <path d="M426 158c39 2 77 1 119 1" />
            <path d="M639 158c42 1 80 1 128 0" />
            <path d="m111 160 52-1 18 7-57-1Z" />
            <path d="M177 166h20m19 0h18m132 0h26m55 0h20m91 0h24m102 0h23" opacity=".55" />
          </g>

          {/* suspension cables */}
          <g opacity=".76" strokeWidth="1.8">
            <path d="M121 158c66-23 116-43 156-62 36 22 94 42 160 42 67 0 119-17 154-41 54 27 106 47 157 62" />
            <path d="M119 159c53-13 101-31 158-63" opacity=".72" />
            <path d="M590 96c56 32 105 49 158 63" opacity=".72" />
          </g>

          {/* hangers */}
          <g opacity=".6" strokeWidth="1.25">
            <path d="M189 134v24m24-34v34m24-45v45m24-57v57m27-51v52m27-40v40m27-32v32m28-25v25m27-19v19m28-17v17m28-17v17m28-20v20m28-26v26m28-35v35m28-45v45m28-53v54m28-43v43m28-34v34m28-24v24" />
            <path d="M280 98v60m310-60v62" opacity=".8" />
          </g>

          {/* towers */}
          <g opacity=".92" strokeWidth="2.1">
            <path d="m273 97 14 0v95h-14z" />
            <path d="m585 97 13 0v95h-13z" />
            <path d="M273 103h14m-14 11h14m-14 20h14m-14 12h14m-14 19h14m-14 13h14" strokeWidth="1.5" />
            <path d="M585 103h13m-13 11h13m-13 20h13m-13 12h13m-13 19h13m-13 13h13" strokeWidth="1.5" />
            <path d="m271 98 9-4 9 4m295 0 8-4 8 4" />
            <path d="M269 192h20m294 0h20" />
          </g>

          {/* river bank and water */}
          <g opacity=".62" strokeWidth="1.7">
            <path d="M47 194c87-4 138-2 205-1 80 2 140-4 208-3 85 1 140 2 208 0 50-1 99 2 157 1" />
            <path d="M46 204c26-1 48-1 77-1m12 0 28 1m155 1 71-1m126 2 58 1m120-2 39-1m31 1 43 1" />
            <path d="M173 196c16 0 25 0 39-1m246 0c19 1 31 1 47 0m182 2c11 0 20 0 31-1" opacity=".7" />
          </g>

          {/* small boat */}
          <g opacity=".8" strokeWidth="1.7">
            <path d="m460 188 9-18 11 18" />
            <path d="m469 170 1 20m-10-2c9 2 17 2 27 0l-5 6c-7 1-13 1-19 0Z" />
            <path d="M465 194c6 2 13 2 20 0" opacity=".6" />
          </g>

          {/* handwritten note and signature */}
          {/* <g fill="currentColor" stroke="none" fontFamily="cursive" fontStyle="italic">
            <text x="366" y="119" fontSize="17" letterSpacing=".2">
              thank you, that's it
            </text>
            <text x="420" y="224" fontSize="14">
              Dev
            </text>
          </g> */}
          <path d="M420 220c9 2 19 2 29 0" opacity=".4" strokeWidth=".8" />
        </g>
      </svg>
      <div className="mt-8 flex justify-center sm:mt-10">
        <IstClock />
      </div>
    </footer>
  );
};

export default Footer;
