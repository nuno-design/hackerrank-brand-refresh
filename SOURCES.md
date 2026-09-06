# Content and design sources

Reviewed August 31, 2026. This is an independent local design exploration,
not Mercor's official website. Rates and metrics are snapshots, not guarantees.

## Design reference

- User-provided Lightspark screenshots.
- https://www.lightspark.com/ — inspected the public styles for typography,
  page width, whitespace, navigation, hero composition, and numbered sections.
  Implementation is original React/CSS, not a copy of Lightspark's source code.
- The font switcher defaults to the native SF Pro system stack. Apple devices
  render SF Pro; other platforms use their closest system sans-serif fallback.
- Aktiv Grotesk Regular, Amiamie Regular, Apfel Grotezk Regular, Supreme
  Regular, and Suisse Intl Trial Regular were copied from the user-provided
  local folders on September 1, 2026. Amiamie and Apfel Grotezk include open-font licenses in their source
  folders; the supplied Supreme license states commercial use is allowed. No
  license file was present in the supplied Aktiv Grotesk folder, so confirm its
  license before public deployment.
- The supplied Suisse Intl trial license permits personal use only. It is
  included for this local prototype and must be replaced with a properly
  licensed production font before public or commercial deployment.
- Available license files are included in the project's `licenses/` directory.
- Inter Variable and Geist Variable are bundled through Fontsource packages.
- Lora Variable, Petrona Variable, EB Garamond Variable, Zilla Slab, Spectral,
  Cambo, Goudy Bookletter 1911, Karma and Crimson Pro Variable are bundled
  through Fontsource under the SIL Open Font License 1.1, which permits
  redistribution, so they ship with the site. Spectral (Production
  Type, 2017) has no variable build, so its static regular weight is what ships.
- Junicode is also OFL 1.1 but has no Fontsource build, so the variable roman
  webfont was taken from the designer's own repository at
  https://github.com/psb1558/Junicode-font on September 4, 2026, together with
  its licence (`licenses/JUNICODE-OFL.txt`). Aggregator sites carry outdated
  Junicode with incorrect licences and were avoided.
- Paragon was downloaded on September 4, 2026 from the designer's own foundry,
  https://fonderiz.fr/paragon/ (Cedric Rossignol-Brunet), and is OFL 1.1, so it
  ships with the site.
- Gambarino (Theo Guillard, Indian Type Foundry) came from Fontshare on
  September 4, 2026, the same source as Supreme, and is free for personal and
  commercial use, so it ships too.
- Remark, Meta Old French, Superior Serif and Lastik are in the cycler but do
  not render: no distribution could be found for the first three under those
  names, and Lastik (That That Type) is retail only. They fall back to Georgia.
  Superior Serif appears to be by Lyons Type, whose site did not respond.
- Recoleta is in the cycler and installed on this machine, but only as a
  fonnts.com copy, which carries no usable licence. It is named rather than
  shipped, and needs buying from Latinotype before any published use.
- Louize appears once in the cycler; it was added with the first serif batch.
- The other serifs in the cycler are named in CSS but deliberately not shipped,
  because this project holds no licence to redistribute them. They render for
  viewers who already have them installed and fall back to Georgia for everyone
  else, the same arrangement SF Pro has here:
  - American Typewriter and Baskerville are macOS system fonts, licensed to the
    machine rather than to this site.
  - P22 Mackinac and Gelica are installed locally as Fontspring DEMO files.
    Fontspring demo licences cover evaluation only and exclude web embedding.
  - Romie and Louize are retail fonts with no web licence on file.
  - The local Loretta files came from fonnts.com, which redistributes fonts
    without the foundry's permission, so they carry no usable licence at all.
    A licence must be bought from the foundry before Loretta is used in
    anything published, and the files should not be embedded meanwhile.
  - Cooper BT is Bitstream's retail cut of Oswald Cooper's 1922 face. It is not
    installed on this machine, so it always falls back to Georgia here; a
    licence would have to be bought from Bitstream/Monotype before it could be
    embedded. The stack also names Cooper Black, which ships with some
    Microsoft Office installs and would render for those viewers.
  - Mondia Light and Verona Serial Light are retail faces with no licence on
    file and no copy installed on this machine, so both always fall back to
    Georgia here. Each stack names the Light cut explicitly, because these are
    static families whose light weight is a separate installed face rather than
    a weight axis.
- Official Mercor logo fetched from https://www.mercor.com/images/m_logo.svg
  on September 1, 2026.

## Mercor content

- https://www.mercor.com/ — 424k roles created, $112 average contracted hourly
  rate, and $4M+ daily expert payouts; APEX and enterprise positioning.
- https://www.mercor.com/mission/ — 300+ professional fields and investor names
  and logo assets: Benchmark, General Catalyst, Felicis, Robinhood Ventures,
  and Menlo Ventures.
- https://www.mercor.com/experts/ — remote, flexible expert work; application
  process and the connection between professional expertise and AI training.
- https://www.mercor.com/stories/ — expert names, roles, linked stories, and
  portraits. Ruby is a biotech research scientist, Milton is an interventional
  radiologist, and Jared is a software engineer. Descriptions are editorial
  summaries, not testimonials or quotations.
- https://www.mercor.com/stories/ruby/
- https://www.mercor.com/stories/milton/
- https://www.mercor.com/stories/jared/
- Social-preview image: https://www.mercor.com/mercor-logo-white.png

## Human portrait mosaic

Updated September 4, 2026: the active mosaic uses a fixed set of distinct
workplace/corporate photographs, one file per tile, without random cycling or
modulo reuse. The 52 current images are 480×480 JPEGs stored in
`public/assets/photos/professionals/`.
They are decorative stock imagery, not named employees or endorsements.
Sources are free Unsplash photos under https://unsplash.com/license.

- ThisisEngineering: https://unsplash.com/photos/smiling-woman-presenting-at-whiteboard-TXxiFuQLBKQ
- Daria Pimkina: https://unsplash.com/photos/woman-in-blue-dress-shirt-and-blue-denim-jeans-standing-beside-brown-wooden-chair-tYaccl19A3Q
- LinkedIn Sales Solutions: https://unsplash.com/photos/woman-wearing-grey-striped-dress-shirt-sitting-down-near-brown-wooden-table-in-front-of-white-laptop-computer-wS73LE0GnKs
- Campaign Creators: https://unsplash.com/photos/woman-sitting-at-table-e6n7uoEnYbA
- Studio Republic: https://unsplash.com/photos/man-in-gray-sweatshirt-sitting-on-chair-in-front-of-imac-fotKKqWNMQ4
- Olga Zhuravleva: https://unsplash.com/photos/woman-in-black-long-sleeve-shirt-and-black-pants-A3MleA0jtoE
- Clay Elliot: https://unsplash.com/photos/woman-in-red-cardigan-smiling-mpDV4xaFP8c
- Christina @ wocintechchat.com: https://unsplash.com/photos/shallow-focus-photo-of-woman-in-gray-jacket-0Zx1bDv5BNY
- Christina @ wocintechchat.com: https://unsplash.com/photos/woman-on-focus-photography-SJvDxw0azqw
- Alex Starnes: https://unsplash.com/photos/smiling-woman-in-yellow-blazer-holding-tablet-PK_t0Lrh7MM
- Microsoft Edge: https://unsplash.com/photos/a-woman-using-a-laptop-1N49Cn7P0Fg
- Brooke Cagle: https://unsplash.com/photos/woman-sitting-around-table-holding-tablet-JBwcenOuRCg
- LinkedIn Sales Solutions: https://unsplash.com/photos/woman-in-orange-long-sleeve-shirt-sitting-beside-table-with-macbook-pro-QgYvORVDdd8
- Tim van der Kuip: https://unsplash.com/photos/man-sitting-on-chair-wearing-gray-crew-neck-long-sleeved-shirt-using-apple-magic-keyboard-CPs2X8JYmS8

- LinkedIn Sales Solutions: https://unsplash.com/photos/man-standing-beside-wall-pAtA8xe_iVM
- Danny Ocean: https://unsplash.com/photos/man-in-gray-suit-jacket-smiling-ehUYU820lcA
- bruce mars: https://unsplash.com/photos/man-using-smartphone-on-chair-8YG31Xn4dSw
- Bobby Barr: https://unsplash.com/photos/man-in-black-suit-jacket-holding-white-ceramic-mug-4ghz4KQWYD0
- Icons8 Team: https://unsplash.com/photos/man-sitting-on-chair-beside-laptop-computer-and-teacup-m0oSTE_MjsI
- Jason Goodman: https://unsplash.com/photos/man-smiling-in-room-fXVx1opWGxM
- Christina @ wocintechchat.com M: https://unsplash.com/photos/woman-sitting-infront-of-monitor-cnDMn1v7hl8
- TECNIC Bioprocess Solutions: https://unsplash.com/photos/a-woman-is-working-at-her-office-desk-9ygN5kqUmNE
- Armin Narimani: https://unsplash.com/photos/a-man-sitting-on-a-couch-using-a-laptop-computer-9Y5kAd6TdVs
- Peter Jones: https://unsplash.com/photos/man-in-blue-suit-jacket-holding-white-tablet-computer-Zyvs2R55HMI
- Rémi Devaux: https://unsplash.com/photos/a-man-in-a-suit-writing-on-a-laptop-qkG6zB8Z0jY
- Moughit Fawzi: https://unsplash.com/photos/a-man-in-a-suit-sitting-at-a-table-with-a-laptop-RZ4iCj_9Yho
- ZBRA Marketing: https://unsplash.com/photos/a-person-sitting-at-a-desk-mQMCOmWqXNw
- Alex Hudson: https://unsplash.com/photos/smiling-man-holding-cup-and-using-smartphone-7AgqAZbogOQ
- Austin Distel: https://unsplash.com/photos/man-sitting-on-sofa-while-using-laptop-VvAcrVa56fc
- LinkedIn Sales Solutions: https://unsplash.com/photos/man-sitting-on-gray-arm-chair-using-silver-laptop-computer-on-building-balcony-at-daytime-nysVe5rsJtc

- Miguelangel Miquelena: https://unsplash.com/photos/man-tapping-on-laptop-computer-EJ3aJ9AuYtg
- Joseph Frank: https://unsplash.com/photos/man-sitting-near-table-with-laptop-and-smartphone-near-window-XGC_1eH_ZGI
- Marc Mintel: https://unsplash.com/photos/woman-in-black-and-white-striped-long-sleeve-shirt-sitting-on-chair-FB3aGPxvg20
- Rodeo Project Management Software: https://unsplash.com/photos/man-in-black-shirt-sitting-on-chair-ciSEiMxDT4E

The denser eight-column layout also uses six distinct portraits from the
earlier set: Jurica Koletić, Jake Nackos, Štefan Štefančík, Albert Dera,
Rachel McDermott, and César Rincón. No photograph is assigned twice.

### Additional photos for the detached 4×4 square

The square contains 16 distinct photos; the main letterform retains its 36 photos.

- [krakenimages — man in white dress shirt sitting beside woman in black long sleeve shirt](https://unsplash.com/photos/man-in-white-dress-shirt-sitting-beside-woman-in-black-long-sleeve-shirt-376KN_ISplE)
- [Ali Morshedlou — man wearing black notched lapel suit jacket in focus photography](https://unsplash.com/photos/man-wearing-black-notched-lapel-suit-jacket-in-focus-photography-WMD64tMfc4k)
- [Filip Rankovic Grobgaard — a man in a suit standing in a room](https://unsplash.com/photos/a-man-in-a-suit-standing-in-a-room-WZXvaEjjqRw)
- [Tony Luginsland — a man in a suit posing for a picture](https://unsplash.com/photos/a-man-in-a-suit-posing-for-a-picture-bbOOTiq-EPA)
- [Christian Buehner — smiling man with glasses and beard portrait](https://unsplash.com/photos/smiling-man-with-glasses-and-beard-portrait-DItYlc26zVI)
- [Joseph Gonzalez — man wearing white V-neck shirt](https://unsplash.com/photos/man-wearing-white-v-neck-shirt-iFgRcqHznqg)
- [lucas Favre — a man with a beard and glasses standing in front of a white wall](https://unsplash.com/photos/a-man-with-a-beard-and-glasses-standing-in-front-of-a-white-wall-_kwpH8O-dNo)
- [Jeppe Mønster — a man in a suit and tie posing for a picture](https://unsplash.com/photos/a-man-in-a-suit-and-tie-posing-for-a-picture-qIZNyuZe638)
- [Zahir Namane — A smiling man in a dark blazer and black turtleneck against a stone pillar](https://unsplash.com/photos/man-in-blazer-and-turtleneck-hwc7eIQiTCE)
- [Giorgio Trovato — a woman with long blonde hair wearing a black shirt](https://unsplash.com/photos/a-woman-with-long-blonde-hair-wearing-a-black-shirt-VzusBjHlKM8)
- [Abu Saeid — A man sitting in front of three computer monitors](https://unsplash.com/photos/a-man-sitting-in-front-of-three-computer-monitors-fdGTi4IcaJc)
- [Tim Bish — a man sitting in front of two computer monitors](https://unsplash.com/photos/a-man-sitting-in-front-of-two-computer-monitors-kf97kfjlkHM)

### Earlier portrait set and retained photo credits

Added September 4, 2026. The logo mosaic uses real stock photographs from
Unsplash, not AI-generated faces or identified Mercor experts. These images
are decorative and do not imply the subjects work with or endorse Mercor.
Local 240×240 JPEG copies are in `public/assets/photos/mosaic/`; the monochrome
treatment is applied in CSS. Downloaded under https://unsplash.com/license.

- Jurica Koletić: https://unsplash.com/photos/man-wearing-henley-top-portrait-7YVZYZeITc8
- Good Faces: https://unsplash.com/photos/a-woman-with-an-afro-is-looking-at-the-camera-xmSWVeGEnJw
- Aiony Haust: https://unsplash.com/photos/woman-wearing-black-crew-neck-shirt-3TLl_97HNJo
- Jimmy Fermin: https://unsplash.com/photos/woman-staring-directly-at-camera-near-pink-wall-bqe0J0b26RQ
- Jake Nackos: https://unsplash.com/photos/woman-in-white-crew-neck-shirt-smiling-IF9TK5Uy-KI
- Albert Dera: https://unsplash.com/photos/mans-grey-and-black-shirt-ILip77SbmOE
- Štefan Štefančík: https://unsplash.com/photos/smiling-woman-wearing-white-and-black-pinstriped-collared-top-QXevDflbl8A
- Filipp Romanovski: https://unsplash.com/photos/woman-in-black-scoop-neck-shirt-CGKYNN3uuVo
- Philip Martin: https://unsplash.com/photos/man-standing-near-balcony-5aGUyCW_PJw
- Lucas Gouvêa: https://unsplash.com/photos/man-wearing-black-shirt-aoEwuEH7YAs
- Andrey Zvyagintsev: https://unsplash.com/photos/woman-in-black-long-sleeve-shirt-x0c6vTO5ibA
- Ayo Ogunseinde: https://unsplash.com/photos/woman-looking-sideways-leaning-on-white-wall-6W4F62sN_yI
- César Rincón: https://unsplash.com/photos/grayscale-photo-of-man-XHVpWcr5grQ
- Rachel McDermott: https://unsplash.com/photos/grayscale-photo-of-woman-wearing-necklace-and-top-0fN7Fxv1eWA
- Christopher Campbell: https://unsplash.com/photos/shallow-focus-photography-of-woman-outdoor-during-day-rDEOVtE7vOs

## Landscape photography

Photography found via web image search and served from local copies:

- Coast: https://images.unsplash.com/photo-1612835612714-21ac36f9e8bd
- Coastal sand and water, Kristaps Ungurs:
  https://unsplash.com/photos/aerial-view-of-forest-sand-and-dark-water-Vmj2bBHUMFk
  (https://images.unsplash.com/photo-1610447027578-efe16575af86)
- Dunes, Silas Baisch:
  https://unsplash.com/photos/beach-during-daytime-51QUGLV6En0
  (https://images.unsplash.com/photo-1559963110-71b394e7494d)

Blur, tint, and masking are CSS treatments. Confirm usage rights for all brand,
portrait, font, and photographic assets before any public production launch.
