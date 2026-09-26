// Fixed photo assignments keep the mosaic stable between renders.
// Photographer credits and original source pages are documented in SOURCES.md.
// Decorative workplace imagery, not identified Mercor employees or endorsements.
const PHOTOS = [
  "1580894732444-8ecded7900cd",
  "1560250097-0b93528c311a",
  "1600275669439-14e40452d20b",
  "1624797432677-6f803a98acb3",
  "1507206130118-b5907f817163",
  "1537511446984-935f663eb1f4",
  "1538688423619-a81d3f23454b",
  "1618568949779-895d81686151",
  "1524749292158-7540c2494485",
  "1544717297-fa95b6ee9643",
  "1614786269829-d24616faf56d",
  "1557425747-929b65a39785",
  "1627161683077-e34782c24d81",
  "1573496528641-1ea45c3ba70e",
  "1573496359142-b8d87734a5a2",
  "1748261595246-5516b94b2dc0",
  "1573497019940-1c28c88b4f3e",
  "1688828792704-4218151b5d97",
  "1611432579402-7037e3e2c1e4",
  "1607544836446-70a0f7e0ad95",
  "1665686308827-eb62e4f6604d",
  "1676119633019-be66d5c4bc4c",
  "1543269664-56d93c1b41a6",
  "1640531005077-ea1edfa38c23",
  "1590650153855-d9e808231d41",
  "1657727534671-f0c753f3a098",
  "1551434678-e076c223a692",
  "1573633509389-0e3075dea01b",
  "1526948128573-703ee1aeb6fa",
  "1507209575474-fa61e9d3086b",
  "1546979859-b7d45d499dd6",
  "1536300099515-6c61b290b654",
  "1608478396233-401d7665a0bb",
  "1606836606984-ceb5bbc93e28",
  "1500648767791-00dcc994a43e",
  "1580489944761-15a19d654956",
  "1544005313-94ddf0286df2",
  "1506794778202-cad84cf45f1d",
  "1506863530036-1efeddceb993",
  "1522075469751-3a6694fb2f61",
];

const MARK_SCALE = 0.0325859;
// Every tile uses the dimensions of the detached square's 4×4 grid.
const SQUARE_SLOTS = [0, 1, 8, 9];
const SQUARE_COLS = 4;
const SQUARE_TILE_WIDTH = 6.02869 / MARK_SCALE / SQUARE_COLS;
const SQUARE_TILE_HEIGHT = 5.87833 / MARK_SCALE / SQUARE_COLS;
const SQUARE_PHOTOS = [
  ...SQUARE_SLOTS.map((index) => PHOTOS[index]),
  "1600880292203-757bb62b4baf",
  "1519085360753-af0119f7cbe7",
  "1718209881014-83732ea8376d",
  "1652471943570-f3590a4e52ed",
  "1568602471122-7832951cc4c5",
  "1507003211169-0a1dd7228f2d",
  "1676989880361-091e12efc056",
  "1648474484044-bb82df2f5a1f",
  "1558222218-b7b54eede3f3",
  "1699899657680-421c2c2d5064",
  "1719400471588-575b23e27bd7",
  "1699932176214-9e010a3d5360",
];
const TILE_COLS = Math.ceil(1000 / SQUARE_TILE_WIDTH);
const TILE_ROWS = Math.ceil(735 / SQUARE_TILE_HEIGHT);
const PHOTO_POOL = [...new Set([...PHOTOS, ...SQUARE_PHOTOS])];
const MAIN_TILES = Array.from({ length: TILE_COLS * TILE_ROWS }, (_, index) => {
  const col = index % TILE_COLS;
  const row = Math.floor(index / TILE_COLS);
  return {
    index,
    col,
    row,
    photo: PHOTO_POOL[index % PHOTO_POOL.length],
  };
}).filter(({ col, row }) => col >= SQUARE_COLS || row >= SQUARE_COLS);

function PhotoTile({ photo, x, y, width, height }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* A tiny overlap prevents subpixel seams between adjacent photos. */}
      <svg x="0" y="0" width={width + 0.15} height={height + 0.15} viewBox={`0 0 ${width} ${height}`} overflow="hidden">
        <g className="mosaic-tile">
          <rect width={width} height={height} fill="var(--mosaic-tile)" />
          <image
            href={`/assets/photos/professionals/${photo}.jpg`}
            width={width}
            height={height}
            preserveAspectRatio="xMidYMid slice"
            className="mosaic-face"
          />
        </g>
      </svg>
    </g>
  );
}

export default function LivingMosaic() {
  return (
    <g className="living-mosaic" clipPath="url(#footer-professions-clip)" stroke="none">
      <defs>
        <filter id="mosaic-olive-duotone" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.09 0.42 0.737255" />
            <feFuncG type="table" tableValues="0.12 0.59 1" />
            <feFuncB type="table" tableValues="0.06 0.13 0.313725" />
          </feComponentTransfer>
        </filter>
        <filter id="mosaic-dark-duotone" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.047 0.20 0.78" />
            <feFuncG type="table" tableValues="0.055 0.65 1.0" />
            <feFuncB type="table" tableValues="0.075 0.32 0.83" />
          </feComponentTransfer>
        </filter>
        <filter id="mosaic-mercor-duotone" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          {/* Deep-green shadows, HackerRank green midtones, pale highlights. */}
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.025 0.086 0.960" />
            <feFuncG type="table" tableValues="0.150 0.678 0.990" />
            <feFuncB type="table" tableValues="0.075 0.333 0.970" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g transform={`scale(${MARK_SCALE})`}>
        <rect width="1000" height="735" fill="var(--mosaic-gap)" />
        {MAIN_TILES.map(({ photo, index, col, row }) => (
          <PhotoTile key={index} photo={photo}
            x={col * SQUARE_TILE_WIDTH} y={row * SQUARE_TILE_HEIGHT}
            width={SQUARE_TILE_WIDTH} height={SQUARE_TILE_HEIGHT} />
        ))}
        {SQUARE_PHOTOS.map((photo, index) => (
          <PhotoTile key={photo} photo={photo}
            x={index % SQUARE_COLS * SQUARE_TILE_WIDTH}
            y={Math.floor(index / SQUARE_COLS) * SQUARE_TILE_HEIGHT}
            width={SQUARE_TILE_WIDTH} height={SQUARE_TILE_HEIGHT} />
        ))}
      </g>
    </g>
  );
}
