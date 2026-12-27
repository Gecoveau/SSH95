const art = {
  power: (
    <>
      <path d="M1 1h12v10H8v2h2v1H3v-1h2v-2H1Z" fill="silver" stroke="black" />
      <path fill="navy" d="M2 2h10v7H2Z" />
      <path
        fill="#ff3025"
        stroke="black"
        d="M9 7h5v1h1v6h-1v1H8v-1H7V9h1V8h1Z"
      />
      <path fill="white" d="M9 10h5v2H9Z" />
    </>
  ),
  help: (
    <>
      <path
        d="M3 1h10v1h1v1h1v10h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1Z"
        fill="#000080"
        stroke="#111"
      />
      <path
        d="M5 4h1V3h5v1h1v4h-2v1H9v1H7V8h2V7h1V5H7v2H5zm2 7h2v2H7Z"
        fill="white"
      />
    </>
  ),
  find: (
    <>
      <path
        fill="#bff"
        stroke="#111"
        d="M3 1h6v1h1v1h1v6h-1v1H9v1H3v-1H2V9H1V3h1V2h1Z"
      />
      <path fill="#fff" d="M3 4h1V3h3v1H5v1H4v2H3Z" />
      <path fill="#000080" stroke="#111" d="M9 11l2-2 4 4-2 2Z" />
    </>
  ),
  folder: (
    <>
      <path d="M1 4h5v1h2v1h7v8H1Z" fill="#ffce42" stroke="#111" />
      <path d="M2 5h4v1H2zm0 2h12v6H2z" fill="#ffff99" />
      <path d="M2 7h12v1H2z" fill="white" />
      <path d="M2 12h12v1H2z" fill="#e6a827" />
    </>
  ),
  pc: (
    <>
      <path d="M2 1h12v10H9v1h6v3H1v-3h6v-1H2z" fill="#ccc" stroke="black" />
      <path d="M3 2h10v8H3Z" fill="#777" />
      <path d="M4 3h8v6H4Z" fill="#000080" />
      <path d="M4 3h8L4 9z" fill="#00bfc8" />
      <path d="M2 12h12v1H2z" fill="white" />
      <path d="M9 13h4v1H9z" />
      <path d="M3 13h1v1H3z" fill="lime" />
    </>
  ),
  sh: (
    <>
      <path fill="#ccc" stroke="black" d="M1 2h14v12H1Z" />
      <path fill="navy" d="M2 3h12v1H2z" />
      <path d="M2 5h12v8H2z" />
      <path
        fill="white"
        d="M3 6h1v1H3zm1 1h1v1H4zm1 1h1v1H5zm-1 1h1v1H4zm-1 1h1v1H3zm4 0h4v1H7z"
      />
    </>
  ),
  box: (
    <>
      <path d="M1 5h2V4h2V3h2V2h3v1h2v1h2v1h1v8h-2v1h-2v1H6v-1H4v-1H2v-1H1z" />
      <path fill="#7fffff" d="M2 5h2V4h2V3h4v1h2v1h1v1h-3v1H7V6H2z" />
      <path fill="#0885ef" d="M2 7h3v1h2v6H6v-1H4v-1H2z" />
      <path fill="#003eaf" d="M8 8h3V7h3v5h-2v1h-2v1H8z" />
      <path fill="white" d="M4 5h3v1H4zm3-1h3v1H7z" />
    </>
  ),
  doc: (
    <>
      <path fill="white" stroke="black" d="M3 1h7l3 3v11H3Z" />
      <path d="M10 1v3h3M5 6h6M5 8h6M5 10h6M5 12h4" fill="none" stroke="#555" />
    </>
  ),
  up: (
    <>
      <path fill="#00ad56" stroke="black" d="M2 8l6-6 6 6h-4v6H6V8z" />
    </>
  ),
  net: (
    <>
      <path d="M1 2h10v8H1zm5 5h9v8H6z" />
      <path fill="aqua" d="M2 3h8v5H2z" />
      <path fill="#ccc" d="M6 7h8v6H6z" />
      <path fill="#007a88" d="M7 8h6v4H7z" />
    </>
  ),
  gear: (
    <>
      <path
        fill="#bbb"
        stroke="#111"
        d="M6 1h4v2h2V2h2v3h-1v1h2v4h-2v2h1v2h-3v-1h-1v2H6v-2H4v1H2v-3h1v-1H1V6h2V4H2V2h3v1h1Z"
      />
      <path fill="white" d="M5 5h6v1H6v5H5Z" />
      <path fill="#008080" stroke="#555" d="M6 6h4v4H6z" />
    </>
  ),
  list: (
    <>
      <path fill="#000080" d="M1 2h3v3H1zM1 7h3v3H1zM1 12h3v3H1z" />
      <path d="M6 3h9v1H6zM6 8h9v1H6zM6 13h9v1H6z" />
    </>
  ),
  refresh: (
    <>
      <path
        fill="#005f14"
        d="M2 8V4h2V2h6v2h2V2h2v6H8V6h2V5H5v3zm12 1v3h-2v2H6v-2H4v2H2V9h6v2H6v1h5V9z"
      />
    </>
  ),
  link: (
    <>
      <path fill="white" stroke="black" d="M2 3h12v11H2Z" />
      <path fill="navy" d="M3 12V8h2V6h3V4l5 3-5 3V8H6v1H5v3z" />
    </>
  ),
  back: <path fill="#002a9b" stroke="#111" d="M1 8l6-6v4h8v4H7v4Z" />,
  next: <path fill="#002a9b" stroke="#111" d="M15 8L9 2v4H1v4h8v4Z" />,
  start: (
    <>
      <path fill="black" d="M1 2h13v10H8v2H1Z" />
      <path fill="#00cecb" d="M2 3h11v8H2z" />
      <path fill="#000080" d="M3 4h9v6H3z" />
      <path fill="white" d="M4 5h1v1H4zM5 6h1v1H5zM4 7h1v1H4zm3 1h3v1H7z" />
      <path fill="#fff488" stroke="black" d="M7 10h8v5H7Z" />
    </>
  ),
};
export type Glyph = keyof typeof art;
export function Icon({ name, size = 16 }: { name: Glyph; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
    >
      {art[name]}
    </svg>
  );
}
